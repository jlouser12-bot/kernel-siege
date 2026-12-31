import re,sys
def L(f): return {m[0]:(int(m[1]),int(m[2])) for m in re.findall(r'"([\w-]+) (\d+),(\d+) g',open(f).read())}
for a,b in zip(sys.argv[1::2],sys.argv[2::2]):
  A,B=L(a),L(b)
  for k in A: print(f'{k:12} {A[k][0]//1000}k/{A[k][1]} -> {B[k][0]//1000}k/{B[k][1]}  {100*(B[k][0]/A[k][0]-1):+.1f}%')
