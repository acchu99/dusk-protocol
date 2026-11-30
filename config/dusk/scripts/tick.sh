#!/bin/sh
# Which Steam tab is showing (0, 1, 2); advances every 9 seconds.
echo $(( $(date +%s) / 9 % 3 ))
