tap(0); run(.5); tap(0); run(2.5); setLevel(2, 1); put(-20, 20); run(.3); document.getElementById('ui').style.display = 'none';
for (const k of ['copper', 'tin', 'stone']) { const q = nodes.find(n => n.type === k); camera.position.set(q.x + 2.2, q.y + 1.6, q.z + 2.2); camera.lookAt(q.x, q.y + .5, q.z); await shot('ore_' + k); }
