import subprocess,json
A=[["main",4,9,0],["main",-14,6,1.5],["main",12,-14,3],["main",0,-20,2]];B=[[n,0,2,i*1.3] for i,n in enumerate("east spire reef1 reef2 reef3 belt1 belt2 crest1 crest2 crest3 crests2 crestw2 crestn3 crestw7".split())];C=[[n,0,2,i*1.7] for i,n in enumerate("frost1 frost2 frost3 frost4 frost5 frostn3 frostl4 frostw3 frostl7 wreck1 shoal1 ruin1 ember1 quiet1".split())]
P=A+B+C; s=open('/root/g/tests/nt.js').read()
for i in range(4): open(f'/root/g/tests/nt{i}.js','w').write(s.replace('PLACES',json.dumps(P[i::4])).replace('CLOCKS','[.76,.88]'))
print(len(P))
