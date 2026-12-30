  // BIGGER, FEWER UPGRADES (held piece, line name `folds`): from the frost crown on, small steps he has not bought are sold together as one.
  // members = the old ids; buying the one grants them all, so every save and every older build understands it. Costs are the plain sum of the
  // members still unowned, so no sky asks for less than before. Members he already owns are never touched. needs = all of these first.
  veilRange: 140, veilRest: 300, veilShow: 10, veilMax: 4,   // aurora veils: from a glide, up to 4 of the dearest standing rocks on an island within 140 m show a climbing string of diamonds for 10 s, once per island in 5 minutes
  wakeRange: 10,                                              // skywalker boots, bought with the hearth: the slipstream reaches 10 m
  bulkFrom: 120, bulkMin: 40, bulkMax: 80, bulkShare: .2, bulkRest: 600,   // the bulk slate: 40 to 80 of the bar he has most of (only from 120 up), a new one ten minutes after the last is filled
  packPour: 5,                                                // builders' frame: seconds between sunbrass pours on his back
  folds: [
    { id: 'board', carrier: 'w_orders1', members: ['w_orders1', 'w_orders2'], name: 'Buyers\' board', text: {
      w_orders1: 'A notice board for the yard. Buyers from the far skies chalk up three orders at a time and pay well over the merchant\'s price, and every fourth order brings a parcel.',
      w_orders2: 'They know your mark, so they pay their best and the slates are rewritten sooner. One slate is a bulk order: crates of whichever bar you have the most of. Fill it and a balloon lifts the crates away.' } },
    { id: 'line', carrier: 't_line1', members: ['t_line1', 't_line2'], name: 'Deep cloud line', text: {
      t_line1: 'A rod and a line that rides the wind under the islands. Stand at the rim of any island and cast. Things drift down there: ore shaken loose, crates off old barges, and stranger things worth keeping.',
      t_line2: 'It comes with the heavy lure on twice the line: bites come sooner, catches are bigger, and the stranger things turn up more often.' } },
    { id: 'forge', carrier: 'w_forge', members: ['w_forge', 'w_brine', 'w_garden2'], name: 'Star forge', text: {
      w_forge: 'Eight batches at once, and nothing takes long. Star catch: one alloy pour in three gives back a piece of what went into it.',
      w_brine: 'A trough of hot spring brine steams beside it and hisses at every pour. Rock you have mined grows back a seventh sooner, everywhere.',
      w_garden2: 'The warm run-off feeds a second bed in your rock garden: three more plots, and everything in all six grows a third faster.' } },
    { id: 'coat', carrier: 'f_sky', members: ['f_sky', 'f_sun', 'f_pearl'], name: 'Crown coat', text: {
      f_sky: 'A coat trimmed with frostwool, and you can see it on you.',
      f_sun: 'Warm sunstones are sewn into the lining: you are never cold again, anywhere, and your hands hold on to ice for longer.',
      f_pearl: 'The boots get ice pearl studs: a little more spring in every jump, and when you land hard, loose pieces within six paces jump into your pack.' } },
    { id: 'veils', carrier: 'a_veil', members: ['a_veil', 'p_loop'], name: 'Aurora veils', text: {
      a_veil: 'Thin panes of aurora glass between the feathers. You lose height an eighth more slowly in a glide, and from the air they pick out the best rocks standing on the islands you pass: look for the strings of lights climbing off them.',
      p_loop: 'A ring of the same glass hums at your belt and takes up no gadget slot: loose pieces hop into your pack from nearly twice as far, and it rings when a rock nearby has grown back.' } },
    { id: 'frame', carrier: 'p_pack9', members: ['p_pack9', 'w_last'], needs: ['p_pack8', 'w_forge'], name: 'Builders\' foundry frame', text: {
      p_pack9: 'Carry 170 pieces. Clean sweep: break the last standing rock of its kind on an island and it pays out a second time.',
      w_last: 'A crucible of the old pattern hangs on the frame, and its twin stands at home. The one on your back pours sunbrass as you walk, from the old brass and sunstone you carry. The one at home melts ten batches at once, and every ingot leaves a little slag gold.' } },
    { id: 'hearth', carrier: 'f_last', members: ['f_last', 'w_end'], needs: ['f_wind', 'p_pack9', 'w_last'], name: 'Ember hearth and Skywalker boots', text: {
      w_end: 'A hearth that never cools: twelve batches at once, and it casts you a bar of the best metal you keep when you come home from a long trip.',
      f_last: 'Boots soled with its coals: the fastest there are, the strongest air jump and the highest leap. At a full run you leave glowing steps, and loose pieces within ten paces are swept along into your pack.' } },
    { id: 'sail', carrier: 'p_pack10', members: ['p_pack10', 'a_ship3'], needs: ['p_pack9', 'a_ship2'], name: 'Ember frame and sail', text: {
      p_pack10: 'Carry 220 pieces, and a grate on the frame burns what will not fit into coin.',
      a_ship3: 'The barge gets a sail that makes its own wind: 300 pieces, nearly twice as fast. When your pack is full it sets out for you without being called and loads your pack when you stand beside it. The grate waits for the barge, and never burns the rare ores from the end of a road.' } },
    // the end of the sunken ruins and of the ember drift: six and five trips to the bench become two each, and each build goes up in front of him when he gets there
    { id: 'gate1', carrier: 'g_gate1', members: ['g_gate1', 'g_gate_mortar', 'g_gate_foot'], name: 'Builders\' gate: raise the pillars', text: {
      g_gate1: 'A broken gate stands on the second ruin, facing empty sky. Raise its two pillars again, and raise them to stay.',
      g_gate_mortar: 'The builders bedded their stones in sky coral, which goes on growing into every joint. It grows where the Waterstair ends, far to the east.',
      g_gate_foot: 'Each pillar stands on a foot of anchor lead, so the wind can lean on it. That lies under the anchor at the bottom of the Plumb line.' } },
    { id: 'gate2', carrier: 'g_gate2', members: ['g_gate2', 'g_gate_lock', 'g_gate_lintel'], needs: ['g_gate1', 'g_gate_mortar', 'g_gate_foot'], own: 1, name: 'Builders\' gate: hang the ring', text: {
      g_gate2: 'The great ring goes back between the pillars, keystone and all. Then see what the gate was built to show.',
      g_gate_lock: 'A lock of cogstone turns it to face the right way. Cogstone lies under the Great Orrery, far to the north.',
      g_gate_lintel: 'It hangs from a beam of runeslate, cut so it reads true. Runeslate is inside the Sealed mountain, at the end of the Sleeper\'s walk, far to the south.' } },
    { id: 'lens1', carrier: 'g_lens1', members: ['g_lens1', 'g_lens_blank'], name: 'Sky lens: the frame and the great blank', text: {
      g_lens1: 'The builders left a mount for a great lens on the second ember isle, aimed straight up. Raise its frame again, with the glass already hanging in it.',
      g_lens_blank: 'A lens that size has to be cast in one piece, from glass that holds the sun. Sunglass lies round the Great kiln at the end of the Glassworks, far to the east.' } },
    { id: 'lens2', carrier: 'g_lens2', members: ['g_lens2', 'g_lens_grind', 'g_lens_polish'], needs: ['g_lens1', 'g_lens_blank'], own: 1, name: 'Sky lens: grind it clear', text: {
      g_lens2: 'The blank is a cloudy lump until it is worked. Turn it in its frame until it is clear, then look up.',
      g_lens_grind: 'Emery brings it to a curve. It is in the stalls of the Roundhouse at the end of the Cinder railway, far to the west.',
      g_lens_polish: 'Pumice takes the frost off. It rose through the floor of the Caldera, at the foot of the Slag river.' } },
  ],
