#!/bin/sh
# Second within the 9 s Steam rotation (0..8). Also drives the clock colon blink.
echo $(( $(date +%s) % 9 ))
