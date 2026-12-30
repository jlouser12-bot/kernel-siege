// a save with the finished organ, loaded fresh: it stands, no arrival plays, flowers are there
tap(0); run(.5); tap(0);run(1);const W=windorgan;return {shown:W.shown,busy:W.busy,fl:W.flowers.n,at:[W.at.x,W.at.z,W.at.yaw.toFixed(3)],saved:S.organ.at,whale:W.whale.st};
