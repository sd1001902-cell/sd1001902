#!/bin/bash
# bash tools/strips.sh 输出名 "兽 招 间隔 帧数" ...  → 并排跑几条，叠成一张
out=$1; shift; i=0; names=""
for spec in "$@"; do set -- $spec; python3 tools/mv4.py $1 $2 _s$i ${3:-170} ${4:-7} > /tmp/_s$i.log 2>&1 & names="$names _s$i"; i=$((i+1)); done; wait
cat /tmp/_s*.log | sort | uniq -c
python3 -c "
import sys
from PIL import Image
ims=[Image.open('out/%s.png'%n) for n in '$names'.split()]
w=max(i.width for i in ims); c=Image.new('RGB',(w,364*len(ims)),'#000')
for i,im in enumerate(ims): c.paste(im,(0,i*364))
c.save('out/$out.png')"
rm -f /tmp/_s*.log
