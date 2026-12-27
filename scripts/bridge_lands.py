"""What the lands of Brückenbauer are cut out of (scripts/build-bridge-lands.py): points and boxes in our own paintings, public/art/deep/place-<place>.webp or
the painting of that name, and for every land the pieces it takes."""

# place, rim (where turf, snow or sand ends and the rock begins), foot (the water line; where a painting has none: how far the rock is clear), left and right edge; all as points [x, y]
CLIFFS = {
    'stones-front': ('four-stones', [(1578, 1312), (1605, 1326), (1650, 1345), (1720, 1340), (1760, 1346), (1830, 1336), (1900, 1336), (1960, 1326), (2008, 1306)],
                     [(1578, 1505), (1600, 1540), (1625, 1555), (1700, 1552), (1870, 1551), (1950, 1546), (2008, 1534)], [(1582, 1300), (1578, 1500), (1590, 1560)], [(2006, 1280), (2009, 1540)]),
    'stones-right': ('four-stones', [(2262, 1348), (2340, 1348), (2400, 1370), (2460, 1374), (2500, 1385), (2560, 1380)],
                     [(2262, 1500), (2290, 1535), (2340, 1559), (2400, 1570), (2480, 1574), (2560, 1576)], [(2294, 1330), (2272, 1420), (2263, 1490), (2272, 1530)], None),
    'stones-left': ('four-stones', [(0, 1256), (60, 1262), (120, 1268), (170, 1256), (250, 1262), (270, 1266)], [(0, 1486), (60, 1482), (130, 1477), (200, 1487), (270, 1489)], None, [(268, 1240), (262, 1500)]),
    'snow-left': ('snow', [(0, 1138), (100, 1152), (200, 1158), (260, 1146), (320, 1152), (362, 1172)], [(0, 1384), (60, 1398), (140, 1401), (290, 1401)], None,
                  [(361, 1160), (344, 1200), (340, 1230), (312, 1262), (311, 1300), (290, 1330), (287, 1370), (273, 1404)]),
    'snow-right': ('snow', [(2150, 1424), (2245, 1430), (2330, 1432), (2400, 1434), (2450, 1420), (2500, 1415), (2560, 1420)], [(2150, 1568), (2190, 1589), (2260, 1606), (2350, 1608), (2450, 1603), (2560, 1586)],
                   [(2191, 1405), (2172, 1480), (2151, 1560), (2160, 1580)], None),
    'wood-left': ('forest', [(0, 1346), (60, 1351), (130, 1356), (300, 1361), (380, 1376), (412, 1390)], [(0, 1516), (100, 1518), (150, 1515), (410, 1520)], None, [(412, 1385), (404, 1430), (372, 1458), (352, 1488), (326, 1522)]),
    'wood-right': ('forest', [(2303, 1366), (2340, 1351), (2400, 1359), (2450, 1362), (2500, 1376), (2560, 1380)], [(2303, 1511), (2400, 1514), (2480, 1523), (2560, 1538)], [(2306, 1350), (2303, 1515)], None),
    'crystal-left': ('crystal', [(665, 1218), (700, 1232), (780, 1243), (850, 1248), (920, 1243), (980, 1228), (1062, 1200)], [(665, 1390), (960, 1402), (985, 1440), (1066, 1430)], [(668, 1210), (664, 1400)], [(1046, 1180), (1056, 1300), (1066, 1470)]),
    'cavern-right': ('cavern', [(2055, 1152), (2160, 1162), (2250, 1153), (2350, 1158), (2440, 1163)], [(2055, 1346), (2110, 1378), (2200, 1377), (2300, 1384), (2440, 1380)], [(2082, 1130), (2068, 1250), (2056, 1345), (2075, 1370)], [(2440, 1140), (2436, 1400)]),
    'wood-wall': ('forest', [(0, 1346), (60, 1351), (130, 1356), (318, 1362)], [(0, 1516), (100, 1518), (150, 1515), (318, 1519)], None, None),
    'snow-mid': ('snow', [(1128, 1686), (1180, 1690), (1250, 1667), (1330, 1672), (1400, 1677), (1500, 1687), (1590, 1682)], [(1128, 1808), (1250, 1791), (1400, 1804), (1500, 1808), (1590, 1798)], None, None),
    'snow-end': ('snow', [(1600, 1684), (1700, 1677), (1790, 1703), (1900, 1698), (2000, 1718), (2085, 1711)], [(1600, 1798), (1700, 1803), (1790, 1823), (1900, 1818), (1990, 1833), (2085, 1828)], None, None),
    'oasis-left': ('oasis', [(62, 804), (100, 803), (200, 800), (300, 798), (404, 802)], [(62, 925), (230, 930), (290, 985), (404, 1012)], None, None),
    'oasis-right': ('oasis', [(2168, 533), (2230, 541), (2300, 552), (2400, 572), (2462, 581)], [(2168, 772), (2230, 760), (2270, 706), (2462, 700)], None, None),
    'oasis-mid': ('oasis', [(1690, 800), (1720, 790), (1800, 780), (1872, 774)], [(1690, 904), (1872, 902)], None, None),
}

# what lies on the cliffs and hangs over their rim, strip by strip: kind, place, from, to, the window in which its lower edge is looked for
CAPS = {
    'front': ('grass', 'four-stones', 1590, 2000, 1290, 1420), 'left': ('grass', 'four-stones', 0, 355, 1225, 1345), 'high': ('grass', 'four-stones', 8, 440, 660, 775),
    'bank': ('grass', 'four-stones', 470, 900, 1240, 1325), 'bank-2': ('grass', 'four-stones', 905, 1320, 1240, 1330), 'right': ('grass', 'four-stones', 2385, 2558, 1340, 1455),
    'wood-1': ('grass', 'forest', 300, 960, 1640, 1740), 'wood-2': ('grass', 'forest', 1300, 1700, 1690, 1790), 'wood-3': ('grass', 'forest', 1870, 2240, 1650, 1740),
    'snow-front': ('snow', 'snow', 1130, 2070, 1600, 1735), 'snow-shelf': ('snow', 'snow', 430, 1040, 1690, 1815), 'snow-far': ('snow', 'snow', 1790, 2110, 880, 985),
    'sand-left': ('sand', 'oasis', 62, 400, 770, 815), 'sand-right': ('sand', 'oasis', 2172, 2460, 505, 600), 'sand-mid': ('sand', 'oasis', 1690, 1872, 745, 815),
}
# strips of foam: place, the cliff whose water line they lie on
SPRAY = {'front': ('four-stones', 'stones-front'), 'right': ('four-stones', 'stones-right'), 'snow-left': ('snow', 'snow-left'), 'snow-right': ('snow', 'snow-right')}
FOAMS = dict(left=['front', 'snow-left', 'right', 'snow-right'], right=['right', 'snow-right', 'front', 'snow-left'])
PEBBLES = ('river-wide-behind', [(1190, 852), (1300, 851), (1420, 863), (1560, 877), (1650, 880), (1800, 875), (1950, 870), (2100, 866), (2300, 856), (2500, 845), (2700, 836), (2940, 824)])

# left, right: the cliffs from the gap outwards, each with how many px of it lie under the one before. rock: the cliff whose tone all take on; tint: [light by, light, red, yellow] added to it
# caps: the strips from the gap outwards; cap: the one whose tone all take on; paint: the same for them, and for ground and far shore, where floor gives nothing else. islet, column, ledges: a cliff and where in it the rock in the water, the standing stone and the ledges are cut out
# top: the ground on the banks, seen flat from the side, boxes. far: the far shore, its water line, and up: how much of the land over it. near: the near shore, its upper edge; pebbles: with the stones of the river's shore; wet: a dark rim at the water
LANDS = {
    'forest': dict(rock='stones-front', left=[('stones-front', 0), ('snow-left', 84), ('wood-left', 112), ('stones-left', 14), ('crystal-left', 24)], right=[('stones-right', 0), ('wood-right', 14), ('snow-right', 50), ('cavern-right', 34)],
                   cap='front', caps=dict(left=['front', 'high', 'bank', 'left'], right=['right', 'left', 'bank-2', 'high', 'front']), islet=('stones-front', 150), column=('snow-right', 152), ledges=[(70, 150), (196, 172)],
                   top=[('four-stones', (455, 1150, 1325, 1262)), ('four-stones', (1840, 1040, 2130, 1230)), ('four-stones', (600, 1400, 1240, 1500))],
                   far=('four-stones', [(470, 1314), (600, 1318), (700, 1340), (820, 1345), (900, 1338), (1000, 1345), (1100, 1349), (1160, 1356), (1290, 1350), (1325, 1340)]), near=(*PEBBLES, {})),
    'water': dict(rock='wood-wall', tint=[1, 0.09, -0.004, 0.004], left=[('wood-wall', 0), ('crystal-left', 24), ('snow-mid', 14), ('stones-left', 14)], right=[('wood-right', 0), ('stones-front', 14), ('snow-right', 50), ('cavern-right', 34)],
                  cap='wood-1', paint=[1, 0.03, -0.006, 0.0], caps=dict(left=['wood-1', 'bank', 'wood-3', 'left'], right=['wood-2', 'wood-3', 'bank-2', 'wood-1']), islet=('wood-wall', 120), column=('snow-right', 152), ledges=[(60, 160), (200, 170)],
                  top=[('forest', (300, 1560, 760, 1650)), ('forest', (1290, 1570, 1700, 1690)), ('forest', (300, 1420, 900, 1540))],
                  far=('forest', [(1310, 1785), (1360, 1790), (1440, 1790), (1520, 1792), (1560, 1765), (1640, 1760), (1760, 1768), (1870, 1765), (1960, 1757), (2060, 1755), (2160, 1748), (2236, 1744)]),
                  near=('meadow-wide-behind', [(0, 905), (2944, 905)], dict(pebbles=520))),
    'ice': dict(plain=(484, 606), rock='snow-end', tint=[1, 0.07, -0.004, -0.012], left=[('snow-end', 0), ('crystal-left', 24), ('snow-left', 84), ('wood-wall', 100)], right=[('snow-right', 0), ('snow-mid', 14), ('wood-right', 14), ('stones-left', 14)],
                cap='snow-front', caps=dict(left=['snow-front', 'snow-shelf', 'snow-far'], right=['snow-shelf', 'snow-far', 'snow-front']), islet=('snow-end', 230), column=('snow-right', 152), ledges=[(70, 150), (250, 172)],
                top=[('snow', (1130, 1500, 2060, 1640)), ('snow', (420, 1640, 1000, 1740))],
                far=('snow', [(500, 1040), (560, 1036), (640, 1038), (700, 1037), (770, 1030), (890, 1022), (1000, 1015), (1130, 1013), (1200, 1007), (1290, 1005)]), near=('snow', [(380, 1196), (1740, 1196)], dict(wet=0.10))),
    'desert': dict(rock='oasis-left', left=[('oasis-left', 0), ('stones-front', 14), ('snow-mid', 14), ('crystal-left', 24)], right=[('oasis-right', 0), ('oasis-mid', 14), ('stones-right', 34), ('snow-end', 14), ('wood-right', 14)],
                   cap='sand-left', caps=dict(left=['sand-left', 'sand-right', 'sand-mid', 'sand-left', 'sand-right', 'sand-mid'], right=['sand-right', 'sand-mid', 'sand-left', 'sand-right', 'sand-mid', 'sand-left']), islet=('oasis-left', 40), column=('snow-right', 152), ledges=[(70, 150), (150, 160)],
                   top=[('oasis', (60, 1640, 2460, 1840)), ('oasis', (60, 1480, 2460, 1640))],
                   far=('oasis', [(690, 1003), (800, 1010), (880, 1012), (1000, 1017), (1100, 1019), (1180, 1020), (1300, 1014), (1400, 1012), (1480, 1012), (1580, 1002)]), near=('oasis', [(100, 1520), (2440, 1520)], dict(wet=0.16))),
    'fire': dict(rock='crystal-left', tint=[1.15, -0.02, 0.026, 0.034], left=[('crystal-left', 0), ('stones-left', 14), ('snow-end', 14), ('wood-wall', 14)], right=[('cavern-right', 0), ('wood-right', 14), ('snow-mid', 14), ('stones-front', 14)],
                 cap='snow-far', paint=[0.62, -0.10, 0.012, 0.022], caps=dict(left=['snow-far', 'snow-front', 'snow-shelf'], right=['snow-shelf', 'snow-front', 'snow-far']), islet=('crystal-left', 170), column=('snow-right', 152), ledges=[(150, 150), (230, 172)],
                 top=[('sea', (450, 1500, 1200, 1610)), ('sea', (420, 1250, 800, 1330))],
                 far=('sea', [(560, 1008), (700, 1014), (800, 1012), (900, 1010), (1000, 1014), (1100, 1010), (1190, 1008)]), near=('sea', [(420, 1300), (1980, 1300)], dict(wet=0.08, paint=[1, 0, 0.012, 0.01])), floor=[1, 0.02, 0.012, 0.01]),
    'mountain': dict(rock='snow-mid', tint=[1, 0.13, 0.0, 0.004], left=[('snow-mid', 0), ('wood-wall', 14), ('stones-front', 14), ('crystal-left', 24)], right=[('stones-left', 0), ('snow-end', 14), ('cavern-right', 34), ('wood-right', 14)],
                     cap='high', paint=[1, 0.075, 0.002, 0.004], caps=dict(left=['bank-2', 'front', 'high', 'wood-1'], right=['left', 'high', 'bank', 'front', 'right']), islet=('snow-mid', 130), column=('snow-right', 152), ledges=[(70, 150), (250, 172)],
                     top=[('mountain-wide-behind', (300, 900, 1500, 1010)), ('four-stones', (1840, 1040, 2130, 1230))],
                     far=('forest', [(330, 1740), (400, 1748), (430, 1760), (520, 1776), (600, 1770), (680, 1778), (760, 1780), (850, 1774), (900, 1778), (1000, 1790), (1100, 1782), (1134, 1770)]),
                     near=('mountain-wide-behind', [(0, 1030), (2048, 1030)], dict(pebbles=900))),
    'sky': dict(rock='crystal-left', tint=[0.85, 0.34, 0.006, -0.012], left=[('crystal-left', 0), ('stones-front', 14), ('snow-mid', 14), ('stones-left', 14)], right=[('snow-right', 0), ('wood-right', 14), ('snow-end', 14), ('cavern-right', 34)],
                cap='snow-shelf', paint=[1, 0.0, 0.008, 0.012], caps=dict(left=['snow-shelf', 'snow-front', 'snow-far'], right=['snow-far', 'snow-front', 'snow-shelf']), islet=('crystal-left', 170), column=('snow-right', 152), ledges=[(150, 150), (230, 172)],
                top=[('encounter-sky-wide', (0, 1010, 2048, 1140))], far=('encounter-sky-wide', [(200, 1100), (700, 1100), (1100, 1140), (1500, 1140), (2048, 1105)]), near=('encounter-sky-wide', [(0, 1120), (400, 1100), (1000, 1138), (1700, 1140), (2048, 1115)], {})),
}
