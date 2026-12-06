#!/bin/bash
# mux ch5 full + split parts (P1 0-128.45, P2 128.45-end)
cd /home/user/studio
ffmpeg -y -loglevel error -framerate 30 -i ch5/hd3/f%04d.jpg -framerate 30 -i ch5/caps3/c%04d.png -i ch5/mix_norm.wav \
  -filter_complex "[0:v][1:v]overlay=0:1164:format=auto,format=yuv420p[v]" -map "[v]" -map 2:a \
  -c:v libx264 -preset slow -crf 20 -maxrate 10M -bufsize 20M -c:a aac -b:a 192k -ac 2 -shortest -movflags +faststart ch5/full_v3.mp4
O=/home/user/Aarongho
ffmpeg -y -loglevel error -i ch5/full_v3.mp4 -t 128.45 -af "afade=t=out:st=127.6:d=0.85" -c:v libx264 -preset slow -crf 20 -c:a aac -b:a 192k -movflags +faststart $O/earth_guardian_ch5_part1_v3.mp4
ffmpeg -y -loglevel error -ss 128.45 -i ch5/full_v3.mp4 -af "afade=t=in:st=0:d=0.3" -c:v libx264 -preset slow -crf 20 -c:a aac -b:a 192k -movflags +faststart $O/earth_guardian_ch5_part2_v3.mp4
for p in 1 2; do ffprobe -v error -show_entries format=duration -of csv=p=0 $O/earth_guardian_ch5_part${p}_v3.mp4; ffmpeg -y -loglevel error -i $O/earth_guardian_ch5_part${p}_v3.mp4 -vf "fps=2,scale=120:213,tile=16x17" -frames:v 1 /tmp/ch5v3_p${p}_check.jpg; done
