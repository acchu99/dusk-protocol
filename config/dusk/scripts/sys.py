#!/usr/bin/env python3
"""Dusk Protocol system sampler.

Samples the machine every 2 s and writes one JSON file that both the Eww
panels and the Waybar micro-meters read:  $XDG_RUNTIME_DIR/dusk/sys.json

  sys.py                 run forever (this is what dusk-sys.service does)
  sys.py --once          print one sample and exit
  sys.py --demo game     fake a state (idle | game | red) to preview alarms

Standard library only. Never wakes a sleeping dGPU: nvidia-smi is only
called when the card's runtime_status is not "suspended".
"""
import fcntl, glob, json, os, re, socket, struct, subprocess, sys, time

HOME = os.path.expanduser("~")
CONF = os.path.join(os.environ.get("XDG_CONFIG_HOME", HOME + "/.config"), "dusk", "dusk.json")
OUT_DIR = os.path.join(os.environ.get("XDG_RUNTIME_DIR", "/tmp"), "dusk")
OUT = os.path.join(OUT_DIR, "sys.json")
INTERVAL = 2.0
HZ = os.sysconf("SC_CLK_TCK") if hasattr(os, "sysconf") else 100
PAGE = os.sysconf("SC_PAGE_SIZE") if hasattr(os, "sysconf") else 4096
JP_DAYS = ["月曜日", "火曜日", "水曜日", "木曜日", "金曜日", "土曜日", "日曜日"]

DEFAULTS = {
    "cpu_name": "CPU", "gpu_name": "GPU", "gpu_pci": "0000:01:00.0", "gpu_vram_mib": 4096,
    "coretemp_hwmon": "coretemp", "fan_hwmon": "hp",
    "disks": [{"name": "System", "path": "/"}],
    "net_interface": "auto", "battery": "auto",
    "thresholds": {"load": [60, 85], "temp": [70, 88], "ram": [70, 88], "battery": [40, 20]},
}


def load_conf():
    c = dict(DEFAULTS)
    try:
        with open(CONF) as f:
            c.update(json.load(f))
    except Exception:
        pass
    return c


def rd(path, default=""):
    try:
        with open(path) as f:
            return f.read().strip()
    except Exception:
        return default


def rdi(path, default=0):
    try:
        return int(rd(path))
    except Exception:
        return default


def lvl(v, pair):
    return "hot" if v >= pair[1] else "warn" if v >= pair[0] else ""


def human(n, rate=False):
    """Bytes as GiB/MiB/KiB, the way Conky showed them."""
    for unit, size in (("GiB", 1 << 30), ("MiB", 1 << 20), ("KiB", 1 << 10)):
        if n >= size:
            v = n / size
            return (f"{v:.2f}" if v < 10 else f"{v:.1f}" if v < 100 else f"{v:.0f}"), unit + ("/s" if rate else "")
    return f"{n:.0f}", "B" + ("/s" if rate else "")


def hjoin(n, rate=False):
    return " ".join(human(n, rate))


def short_rate(n):
    """Compact rate for the top bar: 939, 2.1k, 12k, 1.4M."""
    if n >= 1000 * 1000:
        return f"{n / 1e6:.1f}M" if n < 10e6 else f"{n / 1e6:.0f}M"
    if n >= 1000:
        return f"{n / 1e3:.1f}k" if n < 10e3 else f"{n / 1e3:.0f}k"
    return f"{n:.0f}"


def hwmon(name):
    for d in glob.glob("/sys/class/hwmon/hwmon*"):
        if rd(d + "/name") == name:
            return d
    return None


class Sampler:
    def __init__(self, conf):
        self.c = conf
        self.cpu_prev = None
        self.proc_prev = {}
        self.io_prev = None
        self.net_prev = None
        self.t_prev = None
        self.gpu_cache = (0, None)
        self.ssid_cache = (0, "")
        self.mem_top = ("", 0)
        self.n = 0
        self.net_hist = []
        self.temp_dir = hwmon(conf["coretemp_hwmon"])
        self.fan_dir = hwmon(conf["fan_hwmon"])
        self.temp_file = self._package_temp()
        self.kernel = os.uname().release

    def _package_temp(self):
        if not self.temp_dir:
            return None
        for lab in glob.glob(self.temp_dir + "/temp*_label"):
            if rd(lab).lower().startswith("package"):
                return lab.replace("_label", "_input")
        return self.temp_dir + "/temp1_input"

    # ---- cpu -------------------------------------------------------------
    def cpu(self):
        with open("/proc/stat") as f:
            parts = [int(x) for x in f.readline().split()[1:9]]
        total, idle = sum(parts), parts[3] + parts[4]
        pct, dtotal = 0.0, 0
        if self.cpu_prev:
            dtotal = total - self.cpu_prev[0]
            if dtotal > 0:
                pct = 100.0 * (1 - (idle - self.cpu_prev[1]) / dtotal)
        self.cpu_prev = (total, idle)
        khz = [rdi(p) for p in glob.glob("/sys/devices/system/cpu/cpu[0-9]*/cpufreq/scaling_cur_freq")]
        ghz = max(khz) / 1e6 if khz else 0.0
        temp = rdi(self.temp_file) // 1000 if self.temp_file else 0
        return max(0.0, min(100.0, pct)), dtotal, ghz, temp

    def procs(self, dtotal):
        cur, rows = {}, []
        for stat in glob.glob("/proc/[0-9]*/stat"):
            try:
                with open(stat) as f:
                    s = f.read()
            except Exception:
                continue
            r = s.rfind(")")
            f2 = s[r + 2:].split()
            pid, name = s[: s.find(" ")], s[s.find("(") + 1: r]
            ticks = int(f2[11]) + int(f2[12])
            cur[pid] = ticks
            if dtotal > 0 and pid in self.proc_prev:
                d = ticks - self.proc_prev[pid]
                if d > 0:
                    rows.append((d, name))
        self.proc_prev = cur
        rows.sort(reverse=True)
        out = []
        for d, name in rows[:2]:
            p = 100.0 * d / dtotal
            out.append({"name": name, "cpu": f"{p:.1f}", "bar": round(min(100.0, p * 1.3 + 2))})
        while len(out) < 2:
            out.append({"name": "-", "cpu": "0.0", "bar": 0})
        return out

    def top_mem(self):
        best = ("", 0)
        for statm in glob.glob("/proc/[0-9]*/statm"):
            try:
                with open(statm) as f:
                    rss = int(f.read().split()[1]) * PAGE
                if rss > best[1]:
                    best = (rd(statm[:-5] + "comm"), rss)
            except Exception:
                continue
        return best

    # ---- gpu -------------------------------------------------------------
    def gpu(self):
        st = rd(f"/sys/bus/pci/devices/{self.c['gpu_pci']}/power/runtime_status", "unknown")
        if st == "suspended":
            self.gpu_cache = (0, None)
            return None
        now = time.time()
        if now - self.gpu_cache[0] < 5:
            return self.gpu_cache[1]
        val = None
        try:
            out = subprocess.run(
                ["nvidia-smi", "--query-gpu=utilization.gpu,temperature.gpu,memory.used", "--format=csv,noheader,nounits"],
                capture_output=True, text=True, timeout=3).stdout.strip().splitlines()[0]
            u, t, m = (float(x) for x in out.split(","))
            val = (u, t, m)
        except Exception:
            val = None
        self.gpu_cache = (now, val)
        return val

    # ---- fans ------------------------------------------------------------
    def fans(self):
        if not self.fan_dir:
            return None, None
        f1 = rdi(self.fan_dir + "/fan1_input", -1)
        f2 = rdi(self.fan_dir + "/fan2_input", -1)
        return (None if f1 < 0 else f1), (None if f2 < 0 else f2)

    # ---- memory / disks ----------------------------------------------------
    def mem(self):
        m = {}
        with open("/proc/meminfo") as f:
            for line in f:
                k, v = line.split(":")
                m[k] = int(v.split()[0]) * 1024
        total = m.get("MemTotal", 1)
        used = total - m.get("MemAvailable", 0)
        return used, total, m.get("SwapTotal", 0) - m.get("SwapFree", 0)

    def disks(self):
        out = []
        for d in self.c["disks"]:
            try:
                st = os.statvfs(d["path"])
                size = st.f_blocks * st.f_frsize
                used = size - st.f_bfree * st.f_frsize
                pct = 100.0 * used / (used + st.f_bavail * st.f_frsize) if size else 0
                gib = lambda n: f"{n / (1 << 30):.1f}" if n < 100 << 30 else f"{n / (1 << 30):.0f}"
                out.append({"name": d["name"], "mounted": True, "pct": round(pct), "lit": cells(pct, 32),
                            "text": f"{gib(used)} / {gib(size)} GiB"})
            except Exception:
                out.append({"name": d["name"], "mounted": False, "pct": 0, "lit": 0, "text": "not mounted"})
        return out

    def io(self, dt):
        r = w = 0
        try:
            with open("/proc/diskstats") as f:
                for line in f:
                    p = line.split()
                    if re.fullmatch(r"sd[a-z]+|nvme\d+n\d+|mmcblk\d+|vd[a-z]+", p[2]):
                        r += int(p[5]) * 512
                        w += int(p[9]) * 512
        except Exception:
            pass
        rate = (0, 0)
        if self.io_prev and dt > 0:
            rate = (max(0, r - self.io_prev[0]) / dt, max(0, w - self.io_prev[1]) / dt)
        self.io_prev = (r, w)
        return rate

    # ---- network ---------------------------------------------------------
    def iface(self):
        want = self.c.get("net_interface", "auto")
        if want != "auto":
            return want
        try:
            with open("/proc/net/route") as f:
                for line in f.readlines()[1:]:
                    p = line.split()
                    if p[1] == "00000000":
                        return p[0]
        except Exception:
            pass
        return ""

    def ip(self, ifname):
        try:
            s = socket.socket(socket.AF_INET, socket.SOCK_DGRAM)
            return socket.inet_ntoa(fcntl.ioctl(s.fileno(), 0x8915, struct.pack("256s", ifname[:15].encode()))[20:24])
        except Exception:
            return ""

    def ssid(self, ifname):
        now = time.time()
        if now - self.ssid_cache[0] < 30:
            return self.ssid_cache[1]
        name = ""
        if os.path.isdir(f"/sys/class/net/{ifname}/wireless"):
            for cmd in (["iwgetid", "-r", ifname], ["iw", "dev", ifname, "link"], ["nmcli", "-t", "-f", "active,ssid", "dev", "wifi"]):
                try:
                    out = subprocess.run(cmd, capture_output=True, text=True, timeout=2).stdout
                except Exception:
                    continue
                if cmd[0] == "iwgetid":
                    name = out.strip()
                elif cmd[0] == "iw":
                    m = re.search(r"SSID: (.+)", out)
                    name = m.group(1).strip() if m else ""
                else:
                    m = re.search(r"^yes:(.+)$", out, re.M)
                    name = m.group(1).strip() if m else ""
                if name:
                    break
        elif ifname:
            name = "Wired"
        self.ssid_cache = (now, name)
        return name

    def net(self, dt):
        ifname = self.iface()
        rx = rdi(f"/sys/class/net/{ifname}/statistics/rx_bytes") if ifname else 0
        tx = rdi(f"/sys/class/net/{ifname}/statistics/tx_bytes") if ifname else 0
        down = up = 0.0
        if self.net_prev and self.net_prev[0] == ifname and dt > 0:
            down, up = max(0, rx - self.net_prev[1]) / dt, max(0, tx - self.net_prev[2]) / dt
        self.net_prev = (ifname, rx, tx)
        return ifname, down, up

    # ---- battery ---------------------------------------------------------
    def battery(self):
        name = self.c.get("battery", "auto")
        if name == "auto":
            found = sorted(glob.glob("/sys/class/power_supply/BAT*"))
            if not found:
                return None
            base = found[0]
        else:
            base = "/sys/class/power_supply/" + name
        if not os.path.isdir(base):
            return None
        pct, status = rdi(base + "/capacity"), rd(base + "/status", "Unknown")
        now = rdi(base + "/energy_now") or rdi(base + "/charge_now")
        full = rdi(base + "/energy_full") or rdi(base + "/charge_full")
        rate = rdi(base + "/power_now") or rdi(base + "/current_now")
        left = ""
        if rate > 0 and status in ("Discharging", "Charging"):
            hours = (now if status == "Discharging" else max(0, full - now)) / rate
            left = f"{int(hours)}:{int(hours * 60) % 60:02d}"
        return pct, status, left

    # ---- one sample ------------------------------------------------------
    def sample(self):
        c, th = self.c, self.c["thresholds"]
        now = time.time()
        dt = now - self.t_prev if self.t_prev else 0
        self.t_prev = now
        self.n += 1

        cpu_pct, dtotal, ghz, cpu_t = self.cpu()
        procs = self.procs(dtotal)
        g = self.gpu()
        f1, f2 = self.fans()
        used, total, swap = self.mem()
        if self.n % 3 == 1:
            self.mem_top = self.top_mem()
        r_rate, w_rate = self.io(dt)
        ifname, down, up = self.net(dt)
        self.net_hist = (self.net_hist + [max(down, up)])[-30:]       # 30 samples = the chart's 60 s
        net_scale = max(4096, max(self.net_hist))
        bat = self.battery()
        up_s = float(rd("/proc/uptime", "0").split()[0])
        load1 = rd("/proc/loadavg", "0").split()[0]
        return build(c, th, dict(
            cpu=cpu_pct, cpu_t=cpu_t, ghz=ghz, gpu=g, f1=f1, f2=f2, used=used, total=total, swap=swap,
            mem_top=self.mem_top, disks=self.disks(), r=r_rate, w=w_rate, ifname=ifname, down=down, up=up, net_scale=net_scale,
            ssid=self.ssid(ifname) if ifname else "", ip=self.ip(ifname) if ifname else "",
            bat=bat, up_s=up_s, load=load1, procs=procs, kernel=self.kernel))


def cells(pct, n):
    return max(1 if pct > 0 else 0, round(pct / 100 * n))


def uptime(s):
    d, h, m = int(s // 86400), int(s % 86400 // 3600), int(s % 3600 // 60)
    return f"{d} d {h} h" if d else f"{h} h {m:02d} m" if h else f"{m} m"


def build(c, th, v):
    """Turn raw readings into the display-ready document."""
    t = time.localtime()
    cpu, mem_pct = round(v["cpu"]), 100.0 * v["used"] / max(1, v["total"])
    g = v["gpu"]
    awake = g is not None
    gpu_pct = round(g[0]) if awake else 0
    gpu_t = round(g[1]) if awake else 0
    vram = g[2] if awake else 0
    f1, f2 = v["f1"], v["f2"]
    # Fan 2 is dead (always 0 rpm). Calm "idle" at rest; the warning only when the machine is working.
    stalled = f2 == 0 and (f1 or 0) > 0 and (cpu > 30 or v["cpu_t"] > 70)
    core_alarm = v["cpu_t"] >= th["temp"][1] or (awake and gpu_t >= th["temp"][1])
    cpu_lvl, gpu_lvl, ram_lvl = lvl(cpu, th["load"]), lvl(gpu_pct, th["load"]), lvl(mem_pct, th["ram"])
    temp_state = "THERMAL LIMIT" if core_alarm else "running warm" if max(v["cpu_t"], gpu_t) >= th["temp"][0] else "cool"

    bat = None
    if v["bat"]:
        pct, status, left = v["bat"]
        blvl = "h" if pct <= th["battery"][1] else "w" if pct <= th["battery"][0] else "g"
        text = {"Full": "Charged · on AC", "Not charging": "Plugged in", "Charging": "Charging", "Discharging": "On battery"}.get(status, status)
        if left:
            text += f" · {left} left" if status == "Discharging" else f" · {left} to full"
        bat = {"present": True, "pct": pct, "lit": cells(pct, 12), "lvl": blvl, "text": text, "alarm": blvl == "h" and status == "Discharging"}
    else:
        bat = {"present": False, "pct": 0, "lit": 0, "lvl": "g", "text": "No battery", "alarm": False}

    ns = max(v.get("net_scale", 0), v["down"], v["up"], 4096)
    d_v, d_u = human(v["down"], True)
    u_v, u_u = human(v["up"], True)
    used_g, total_g = v["used"] / (1 << 30), v["total"] / (1 << 30)

    def meter(label, pct, level, text=None, dim=False):
        cls = [f"p{min(100, max(0, round(pct / 5) * 5))}"] + ([level] if level else []) + (["asleep"] if dim else [])
        return {"text": f"<span size='x-small' letter_spacing='1200' alpha='55%'>{label}</span> {text or str(round(pct)) + '%'}", "class": cls, "percentage": round(pct)}

    return {
        "ts": int(time.time()),
        "clock": {"h": time.strftime("%H", t), "m": time.strftime("%M", t), "day": time.strftime("%A", t).upper(),
                  "jp": JP_DAYS[t.tm_wday], "date": time.strftime("%-d %B %Y", t)},
        "cpu": {"pct": cpu, "lvl": cpu_lvl, "temp": v["cpu_t"], "tlvl": lvl(v["cpu_t"], th["temp"]), "ghz": f"{v['ghz']:.2f}", "name": c["cpu_name"]},
        "gpu": {"awake": awake, "pct": gpu_pct, "lvl": gpu_lvl, "temp": gpu_t, "tlvl": lvl(gpu_t, th["temp"]),
                "vram": f"{vram / 1024:.1f}G", "name": c["gpu_name"]},
        "core": {"state": temp_state, "slvl": "hot" if core_alarm else "warn" if temp_state != "cool" else "", "alarm": core_alarm},
        "fan": {"f1": "idle" if not f1 else f"{f1:,} rpm", "f1_on": bool(f1),
                "f2": "stalled" if stalled else "idle" if not f2 else f"{f2:,} rpm", "f2_stalled": stalled, "present": f1 is not None},
        "procs": v["procs"],
        "mem": {"pct": round(mem_pct), "lvl": ram_lvl, "lit": cells(mem_pct, 32), "text": f"{used_g:.2f} / {total_g:.2f} GiB",
                "top": f"{v['mem_top'][0]} · {hjoin(v['mem_top'][1])}" if v["mem_top"][0] else "",
                "swap": "swap unused" if v["swap"] < (1 << 20) else "swap " + hjoin(v["swap"]), "swap_used": v["swap"] >= (1 << 20),
                "note": "almost full" if ram_lvl == "hot" else ""},
        "disks": v["disks"],
        "io": f"R {hjoin(v['r'], True)} · W {hjoin(v['w'], True)}",
        "net": {"up_": bool(v["ifname"]), "label": " · ".join(x for x in (v["ssid"], v["ip"]) if x) or "offline",
                # split for the panel: the NETWORK header shows label_masked until hovered, then label
                "ssid": v["ssid"], "ip": v["ip"],
                "label_masked": " · ".join(x for x in (v["ssid"], "•••.•••.•••.•••" if v["ip"] else "") if x) or "offline",
                "down": d_v, "down_u": d_u, "up": u_v, "up_u": u_u, "down_raw": round(v["down"]), "up_raw": round(v["up"]),
                # one scale for both directions; upload is inverted so a plain graph draws it hanging from the midline
                "down_pct": round(100 * v["down"] / ns), "up_inv": 100 - round(100 * v["up"] / ns)},
        "bat": bat,
        "uptime": uptime(v["up_s"]), "load": v["load"], "kernel": v["kernel"],
        "bar": {"cpu": meter("CPU", cpu, cpu_lvl), "gpu": meter("GPU", gpu_pct, gpu_lvl, None if awake else "zZ", not awake),
                "ram": meter("RAM", mem_pct, ram_lvl), "net": short_rate(v["down"])},
    }


# ---- demo states (for previewing the design without stressing the machine) ----
def demo(conf, state):
    import random
    j = lambda b, a: max(0, b + random.uniform(-a, a))
    S = {
        "idle": dict(cpu=j(8, 3), cpu_t=48, ghz=3.80, gpu=None, f1=0, f2=0, used=1.51, swap=0, top=("cosmic-comp", 182 << 20),
                     r=0, w=111 << 10, down=j(2100, 900), up=j(2400, 900), bat=(100, "Full", ""), up_s=18 * 60, load="0.05",
                     procs=[("cosmic-comp", 2.1), ("firefox", 1.4)]),
        "game": dict(cpu=j(61, 5), cpu_t=78, ghz=3.42, gpu=(j(96, 3), 74, 3686), f1=4300, f2=0, used=9.64, swap=0, top=("witcher3.exe", int(6.1 * (1 << 30))),
                     r=38 << 20, w=int(1.2 * (1 << 20)), down=j(1.3e6, 5e5), up=j(98e3, 4e4), bat=(100, "Not charging", ""), up_s=91 * 60, load="4.12",
                     procs=[("witcher3.exe", 48.2), ("steam", 3.1)]),
        "red": dict(cpu=j(98, 2), cpu_t=94, ghz=2.60, gpu=(100, 86, 3993), f1=5100, f2=0, used=14.2, swap=int(2.1 * (1 << 30)), top=("witcher3.exe", int(7.9 * (1 << 30))),
                    r=4 << 20, w=22 << 20, down=j(320e3, 9e4), up=j(42e3, 2e4), bat=(17, "Discharging", "0:22"), up_s=182 * 60, load="9.80",
                    procs=[("witcher3.exe", 71.5), ("shader-cache", 19.3)]),
    }[state]
    total = int(15.56 * (1 << 30))
    disks = [{"name": "System", "mounted": True, "pct": 18, "lit": cells(18, 32), "text": "20.7 / 115 GiB"},
             {"name": "Games HDD", "mounted": True, "pct": 35, "lit": cells(35, 32), "text": "321 / 916 GiB"}]
    return build(conf, conf["thresholds"], dict(
        cpu=min(100, S["cpu"]), cpu_t=S["cpu_t"], ghz=S["ghz"], gpu=S["gpu"], f1=S["f1"], f2=S["f2"], used=int(S["used"] * (1 << 30)), total=total,
        swap=S["swap"], mem_top=S["top"], disks=disks, r=S["r"], w=S["w"], ifname="wlan0", down=S["down"], up=S["up"], ssid="HomeWiFi-5G",
        ip="192.168.1.20", bat=S["bat"], up_s=S["up_s"], load=S["load"], kernel="7.3.5-2-cachyos",
        procs=[{"name": n, "cpu": f"{p:.1f}", "bar": round(min(100, p * 1.3 + 2))} for n, p in S["procs"]]))


def empty(conf):
    """A blank document, shown by the panels while the sampler is not running."""
    doc = build(conf, conf["thresholds"], dict(
        cpu=0, cpu_t=0, ghz=0, gpu=None, f1=None, f2=None, used=0, total=1, swap=0, mem_top=("", 0),
        disks=[{"name": d["name"], "mounted": False, "pct": 0, "lit": 0, "text": "waiting for sampler"} for d in conf["disks"]],
        r=0, w=0, ifname="", down=0, up=0, ssid="", ip="", bat=None, up_s=0, load="-", kernel="sampler not running",
        procs=[{"name": "-", "cpu": "0.0", "bar": 0}] * 2))
    doc["clock"] = {"h": "--", "m": "--", "day": "NO DATA", "jp": "", "date": "dusk-sys.service is not running"}
    doc["core"]["state"] = "no data"
    return doc


def write(doc):
    os.makedirs(OUT_DIR, exist_ok=True)
    tmp = OUT + ".tmp"
    with open(tmp, "w") as f:
        json.dump(doc, f, ensure_ascii=False)
    os.replace(tmp, OUT)


def main():
    conf = load_conf()
    args = sys.argv[1:]
    if "--empty" in args:
        print(json.dumps(empty(conf), ensure_ascii=False))
        return
    state = args[args.index("--demo") + 1] if "--demo" in args else os.environ.get("DUSK_DEMO")
    if state and state not in ("idle", "game", "red"):
        sys.exit("demo state must be idle, game or red")
    smp = None if state else Sampler(conf)
    if smp:
        smp.sample()                      # prime the deltas
        time.sleep(0.5 if "--once" in args else INTERVAL)
    while True:
        try:
            doc = demo(conf, state) if state else smp.sample()
        except Exception as e:            # never die on a transient read error
            print("sample failed:", e, file=sys.stderr)
            time.sleep(INTERVAL)
            continue
        if "--once" in args:
            print(json.dumps(doc, indent=1, ensure_ascii=False))
            return
        write(doc)
        time.sleep(INTERVAL)


if __name__ == "__main__":
    main()
