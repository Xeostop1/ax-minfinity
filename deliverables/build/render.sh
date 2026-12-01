#!/usr/bin/env bash
# 사용: render.sh <build script> <deck.pptx> <prefix>  → 스크래치 폴더에 2장씩 묶은 미리보기 생성
set -e
export PPTX_SKILL=/root/.claude/skills/synced/7eb4fe18-1269-4916-832b-01670ab974d0_94a4422a-2a1d-40ab-bd9f-38bc48026a62/pptx
B=$(cd "$(dirname "$0")" && pwd); D=$(dirname "$B")
R=/tmp/claude-0/-home-user-ax-minfinity/ea89023e-b8c6-5d49-a4d9-a00aa9ad2466/scratchpad/r
NODE_PATH=$B/node_modules node "$B/$1"
python $PPTX_SKILL/scripts/office/validate.py "$D/$2" | tail -1
mkdir -p $R; cp "$D/$2" $R/$3.pptx; cd $R
python $PPTX_SKILL/scripts/office/soffice.py --headless --convert-to pdf $3.pptx >/dev/null 2>&1
rm -f $3-*.jpg pair-$3-*.jpg; pdftoppm -jpeg -r 80 $3.pdf $3
python3 -c "
from PIL import Image;import glob
fs=sorted(glob.glob('$3-*.jpg'))
for i in range(0,len(fs),2):
    ims=[Image.open(f) for f in fs[i:i+2]];w=ims[0].width;h=sum(im.height for im in ims)+10
    m=Image.new('RGB',(w,h),'red');y=0
    for im in ims: m.paste(im,(0,y));y+=im.height+10
    m.save(f'pair-$3-{i//2+1:02d}.jpg')
print(len(fs),'slides')"
