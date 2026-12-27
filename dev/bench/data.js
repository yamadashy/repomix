window.BENCHMARK_DATA = {
  "lastUpdate": 1798358773400,
  "repoUrl": "https://github.com/yamadashy/repomix",
  "entries": {
    "Repomix Performance": [
      {
        "commit": {
          "author": {
            "email": "koukun0120@gmail.com",
            "name": "Kazuki Yamada",
            "username": "yamadashy"
          },
          "committer": {
            "email": "koukun0120@gmail.com",
            "name": "Kazuki Yamada",
            "username": "yamadashy"
          },
          "distinct": true,
          "id": "406194748f0acee935e832ea0bc9050d73c59af9",
          "message": "fix(ci): Fix git switch after orphan branch creation\n\ngit switch - fails after git switch --orphan because there is no\nprevious branch reference. Save the branch name explicitly instead.\n\nCo-Authored-By: Claude Opus 4.6 (1M context) <noreply@anthropic.com>",
          "timestamp": "2026-03-28T02:10:38+09:00",
          "tree_id": "3ebc767a4889903e9d95c98f1d48778691170d87",
          "url": "https://github.com/yamadashy/repomix/commit/406194748f0acee935e832ea0bc9050d73c59af9"
        },
        "date": 1774631560768,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "Repomix Pack (macOS)",
            "value": 2261,
            "range": "±625",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 1884ms, Q3: 2509ms\nAll times: 1577, 1630, 1666, 1846, 1882, 1884, 1916, 1990, 2085, 2251, 2261, 2309, 2314, 2369, 2425, 2509, 2565, 2588, 2669, 2878ms"
          },
          {
            "name": "Repomix Pack (Linux)",
            "value": 3316,
            "range": "±30",
            "unit": "ms",
            "extra": "Median of 10 runs\nQ1: 3295ms, Q3: 3325ms\nAll times: 3283, 3291, 3295, 3298, 3313, 3316, 3317, 3325, 3325, 3352ms"
          },
          {
            "name": "Repomix Pack (Windows)",
            "value": 3646,
            "range": "±33",
            "unit": "ms",
            "extra": "Median of 10 runs\nQ1: 3640ms, Q3: 3673ms\nAll times: 3624, 3628, 3640, 3641, 3644, 3646, 3657, 3673, 3682, 3690ms"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "koukun0120@gmail.com",
            "name": "Kazuki Yamada",
            "username": "yamadashy"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "8ddc0471d05a27eb603531a7d0d62c504df47104",
          "message": "Merge pull request #1320 from yamadashy/renovate/homebrew-actions-digest\n\nchore(deps): update homebrew/actions digest to b2a302b",
          "timestamp": "2026-03-28T10:49:31+09:00",
          "tree_id": "fa7ab07e7ab4dc01869a0fb561be8282500bd38d",
          "url": "https://github.com/yamadashy/repomix/commit/8ddc0471d05a27eb603531a7d0d62c504df47104"
        },
        "date": 1774662715133,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "Repomix Pack (macOS)",
            "value": 1664,
            "range": "±134",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 1652ms, Q3: 1786ms\nAll times: 1607, 1613, 1634, 1645, 1648, 1652, 1658, 1660, 1661, 1662, 1664, 1664, 1693, 1699, 1770, 1786, 1844, 1849, 1875, 1888ms"
          },
          {
            "name": "Repomix Pack (Linux)",
            "value": 3114,
            "range": "±26",
            "unit": "ms",
            "extra": "Median of 10 runs\nQ1: 3101ms, Q3: 3127ms\nAll times: 3089, 3099, 3101, 3101, 3109, 3114, 3124, 3127, 3128, 3128ms"
          },
          {
            "name": "Repomix Pack (Windows)",
            "value": 4630,
            "range": "±958",
            "unit": "ms",
            "extra": "Median of 10 runs\nQ1: 3877ms, Q3: 4835ms\nAll times: 3848, 3871, 3877, 3880, 4594, 4630, 4816, 4835, 4856, 5019ms"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "koukun0120@gmail.com",
            "name": "Kazuki Yamada",
            "username": "yamadashy"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "2deea309a618c4d2561cec6669bfd54f8aef1b91",
          "message": "Merge pull request #1321 from yamadashy/renovate/anthropics-claude-code-action-1.x\n\nchore(deps): update anthropics/claude-code-action action to v1.0.76",
          "timestamp": "2026-03-28T10:50:01+09:00",
          "tree_id": "14ac636dc454740127c4cfd655ce5740c096de15",
          "url": "https://github.com/yamadashy/repomix/commit/2deea309a618c4d2561cec6669bfd54f8aef1b91"
        },
        "date": 1774662854495,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "Repomix Pack (macOS)",
            "value": 1677,
            "range": "±76",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 1664ms, Q3: 1740ms\nAll times: 1572, 1641, 1641, 1642, 1654, 1664, 1669, 1673, 1674, 1675, 1677, 1684, 1685, 1686, 1738, 1740, 1745, 1754, 1756, 2045ms"
          },
          {
            "name": "Repomix Pack (Linux)",
            "value": 3173,
            "range": "±31",
            "unit": "ms",
            "extra": "Median of 10 runs\nQ1: 3148ms, Q3: 3179ms\nAll times: 3092, 3105, 3148, 3158, 3164, 3173, 3173, 3179, 3192, 3321ms"
          },
          {
            "name": "Repomix Pack (Windows)",
            "value": 5136,
            "range": "±394",
            "unit": "ms",
            "extra": "Median of 10 runs\nQ1: 4888ms, Q3: 5282ms\nAll times: 4261, 4821, 4888, 5049, 5127, 5136, 5204, 5282, 5387, 5714ms"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "koukun0120@gmail.com",
            "name": "Kazuki Yamada",
            "username": "yamadashy"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "c6b4561f0832a2d886525407bc16ad951f5ad5ac",
          "message": "Merge pull request #1322 from yamadashy/dependabot/npm_and_yarn/npm_and_yarn-632f0598a2\n\nchore(deps): bump the npm_and_yarn group across 2 directories with 1 update",
          "timestamp": "2026-03-28T11:10:49+09:00",
          "tree_id": "e06982b819ddd21e28ab75fa9cd1658ad71daf84",
          "url": "https://github.com/yamadashy/repomix/commit/c6b4561f0832a2d886525407bc16ad951f5ad5ac"
        },
        "date": 1774663996158,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "Repomix Pack (macOS)",
            "value": 1799,
            "range": "±211",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 1726ms, Q3: 1937ms\nAll times: 1665, 1679, 1682, 1692, 1724, 1726, 1740, 1742, 1760, 1774, 1799, 1819, 1841, 1889, 1917, 1937, 2000, 2009, 2069, 2078ms"
          },
          {
            "name": "Repomix Pack (Linux)",
            "value": 3086,
            "range": "±17",
            "unit": "ms",
            "extra": "Median of 10 runs\nQ1: 3076ms, Q3: 3093ms\nAll times: 3062, 3072, 3076, 3082, 3083, 3086, 3089, 3093, 3199, 3608ms"
          },
          {
            "name": "Repomix Pack (Windows)",
            "value": 4231,
            "range": "±296",
            "unit": "ms",
            "extra": "Median of 10 runs\nQ1: 4078ms, Q3: 4374ms\nAll times: 4050, 4074, 4078, 4171, 4199, 4231, 4265, 4374, 4415, 4550ms"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "koukun0120@gmail.com",
            "name": "Kazuki Yamada",
            "username": "yamadashy"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "990b4e96ea77332820df67cb8f3ba1bf1b581ff6",
          "message": "Merge pull request #1324 from yamadashy/renovate/codecov-codecov-action-5.x\n\nchore(deps): update codecov/codecov-action action to v5.5.3",
          "timestamp": "2026-03-28T11:23:41+09:00",
          "tree_id": "110227f24fc04436604f55dc6ddf5496be293e31",
          "url": "https://github.com/yamadashy/repomix/commit/990b4e96ea77332820df67cb8f3ba1bf1b581ff6"
        },
        "date": 1774664738813,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "Repomix Pack (macOS)",
            "value": 1609,
            "range": "±72",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 1595ms, Q3: 1667ms\nAll times: 1573, 1582, 1587, 1589, 1594, 1595, 1595, 1596, 1608, 1609, 1609, 1613, 1631, 1632, 1647, 1667, 1811, 1817, 1852, 2090ms"
          },
          {
            "name": "Repomix Pack (Linux)",
            "value": 3153,
            "range": "±20",
            "unit": "ms",
            "extra": "Median of 10 runs\nQ1: 3139ms, Q3: 3159ms\nAll times: 3124, 3125, 3139, 3142, 3149, 3153, 3158, 3159, 3174, 3176ms"
          },
          {
            "name": "Repomix Pack (Windows)",
            "value": 3876,
            "range": "±60",
            "unit": "ms",
            "extra": "Median of 10 runs\nQ1: 3841ms, Q3: 3901ms\nAll times: 3836, 3838, 3841, 3848, 3856, 3876, 3893, 3901, 3924, 4049ms"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "koukun0120@gmail.com",
            "name": "Kazuki Yamada",
            "username": "yamadashy"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "308c11b4c8606531dabc86ab9f84d21bd7534669",
          "message": "Merge pull request #1323 from yamadashy/renovate/browser-non-major-dependencies\n\nchore(deps): update browser non-major dependencies",
          "timestamp": "2026-03-28T11:24:57+09:00",
          "tree_id": "3ebef7be38852e9a980619d94f4d76d812cba651",
          "url": "https://github.com/yamadashy/repomix/commit/308c11b4c8606531dabc86ab9f84d21bd7534669"
        },
        "date": 1774664885412,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "Repomix Pack (macOS)",
            "value": 2185,
            "range": "±229",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 2090ms, Q3: 2319ms\nAll times: 1669, 1684, 1706, 1875, 2083, 2090, 2117, 2126, 2151, 2165, 2185, 2224, 2252, 2283, 2300, 2319, 2392, 2421, 2575, 2590ms"
          },
          {
            "name": "Repomix Pack (Linux)",
            "value": 2950,
            "range": "±15",
            "unit": "ms",
            "extra": "Median of 10 runs\nQ1: 2939ms, Q3: 2954ms\nAll times: 2909, 2910, 2939, 2943, 2948, 2950, 2951, 2954, 2968, 2995ms"
          },
          {
            "name": "Repomix Pack (Windows)",
            "value": 4057,
            "range": "±76",
            "unit": "ms",
            "extra": "Median of 10 runs\nQ1: 3996ms, Q3: 4072ms\nAll times: 3959, 3982, 3996, 4029, 4040, 4057, 4066, 4072, 4384, 4524ms"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "koukun0120@gmail.com",
            "name": "Kazuki Yamada",
            "username": "yamadashy"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "a49d81aa861407eda9badbb6f52e00df30c29b8e",
          "message": "Merge pull request #1302 from yamadashy/perf/pre-init-metrics-worker-pool\n\nperf(core): Pre-initialize metrics worker pool to overlap tiktoken WASM loading",
          "timestamp": "2026-03-28T13:58:11+09:00",
          "tree_id": "40b6c10cc2ad12217414cec53c6c5482641847d1",
          "url": "https://github.com/yamadashy/repomix/commit/a49d81aa861407eda9badbb6f52e00df30c29b8e"
        },
        "date": 1774674057481,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "Repomix Pack (macOS)",
            "value": 1571,
            "range": "±71",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 1545ms, Q3: 1616ms\nAll times: 1508, 1529, 1532, 1538, 1540, 1545, 1554, 1556, 1559, 1570, 1571, 1581, 1585, 1588, 1601, 1616, 1631, 1736, 1812, 1958ms"
          },
          {
            "name": "Repomix Pack (Linux)",
            "value": 3154,
            "range": "±59",
            "unit": "ms",
            "extra": "Median of 10 runs\nQ1: 3134ms, Q3: 3193ms\nAll times: 3106, 3115, 3134, 3144, 3148, 3154, 3168, 3193, 3563, 3652ms"
          },
          {
            "name": "Repomix Pack (Windows)",
            "value": 3823,
            "range": "±104",
            "unit": "ms",
            "extra": "Median of 10 runs\nQ1: 3784ms, Q3: 3888ms\nAll times: 3772, 3773, 3784, 3788, 3793, 3823, 3838, 3888, 3999, 4158ms"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "koukun0120@gmail.com",
            "name": "Kazuki Yamada",
            "username": "yamadashy"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "aeed190bf80722edca61c41382d44eb73d9febc0",
          "message": "Merge pull request #1306 from yamadashy/perf/optimize-startup-output-paths\n\nperf(core): Remove Zod from startup path and optimize output generation",
          "timestamp": "2026-03-28T14:28:58+09:00",
          "tree_id": "6dffd682ce454eb8853e0c180d89b700357b1d70",
          "url": "https://github.com/yamadashy/repomix/commit/aeed190bf80722edca61c41382d44eb73d9febc0"
        },
        "date": 1774676212312,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "Repomix Pack (macOS)",
            "value": 1591,
            "range": "±81",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 1557ms, Q3: 1638ms\nAll times: 1534, 1542, 1543, 1544, 1546, 1557, 1559, 1565, 1568, 1589, 1591, 1594, 1601, 1610, 1615, 1638, 1666, 1669, 1723, 1878ms"
          },
          {
            "name": "Repomix Pack (Linux)",
            "value": 2916,
            "range": "±15",
            "unit": "ms",
            "extra": "Median of 10 runs\nQ1: 2905ms, Q3: 2920ms\nAll times: 2893, 2905, 2905, 2908, 2913, 2916, 2918, 2920, 2937, 2996ms"
          },
          {
            "name": "Repomix Pack (Windows)",
            "value": 3797,
            "range": "±329",
            "unit": "ms",
            "extra": "Median of 10 runs\nQ1: 3748ms, Q3: 4077ms\nAll times: 3546, 3690, 3748, 3759, 3775, 3797, 4070, 4077, 4440, 5020ms"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "koukun0120@gmail.com",
            "name": "Kazuki Yamada",
            "username": "yamadashy"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "18f65a56ae3994db46a3c450053dc44130c98240",
          "message": "Merge pull request #1328 from yamadashy/renovate/oven-sh-setup-bun-2.x\n\nchore(deps): update oven-sh/setup-bun action to v2.2.0",
          "timestamp": "2026-03-28T14:43:36+09:00",
          "tree_id": "116280771ade5aa1c0ee472d3f3cac1b91c0f41b",
          "url": "https://github.com/yamadashy/repomix/commit/18f65a56ae3994db46a3c450053dc44130c98240"
        },
        "date": 1774676855912,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "Repomix Pack (macOS)",
            "value": 1833,
            "range": "±72",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 1799ms, Q3: 1871ms\nAll times: 1704, 1717, 1738, 1741, 1791, 1799, 1804, 1809, 1818, 1833, 1833, 1836, 1839, 1863, 1870, 1871, 1873, 1876, 1897, 2488ms"
          },
          {
            "name": "Repomix Pack (Linux)",
            "value": 2976,
            "range": "±92",
            "unit": "ms",
            "extra": "Median of 10 runs\nQ1: 2932ms, Q3: 3024ms\nAll times: 2899, 2920, 2932, 2947, 2973, 2976, 2993, 3024, 3037, 3053ms"
          },
          {
            "name": "Repomix Pack (Windows)",
            "value": 3531,
            "range": "±22",
            "unit": "ms",
            "extra": "Median of 10 runs\nQ1: 3522ms, Q3: 3544ms\nAll times: 3504, 3518, 3522, 3524, 3526, 3531, 3532, 3544, 3547, 3598ms"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "koukun0120@gmail.com",
            "name": "Kazuki Yamada",
            "username": "yamadashy"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "66e5e1080e6df5ca93aa5731b346b4aec2ea7e82",
          "message": "Merge pull request #1325 from yamadashy/renovate/root-non-major-dependencies\n\nfix(deps): update root non-major dependencies",
          "timestamp": "2026-03-28T14:44:15+09:00",
          "tree_id": "633055fed4c6b853876d33dae048e5f758ec77ea",
          "url": "https://github.com/yamadashy/repomix/commit/66e5e1080e6df5ca93aa5731b346b4aec2ea7e82"
        },
        "date": 1774676986391,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "Repomix Pack (macOS)",
            "value": 1656,
            "range": "±624",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 1625ms, Q3: 2249ms\nAll times: 1550, 1584, 1599, 1619, 1620, 1625, 1628, 1630, 1638, 1650, 1656, 1710, 1742, 1825, 2080, 2249, 2691, 2702, 2760, 3375ms"
          },
          {
            "name": "Repomix Pack (Linux)",
            "value": 2884,
            "range": "±25",
            "unit": "ms",
            "extra": "Median of 10 runs\nQ1: 2877ms, Q3: 2902ms\nAll times: 2866, 2866, 2877, 2879, 2881, 2884, 2888, 2902, 2917, 2928ms"
          },
          {
            "name": "Repomix Pack (Windows)",
            "value": 3671,
            "range": "±151",
            "unit": "ms",
            "extra": "Median of 10 runs\nQ1: 3636ms, Q3: 3787ms\nAll times: 3589, 3601, 3636, 3642, 3663, 3671, 3742, 3787, 3800, 3807ms"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "koukun0120@gmail.com",
            "name": "Kazuki Yamada",
            "username": "yamadashy"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "a801b60bcff81cd77e1f8efc431d9fc3460c5beb",
          "message": "Merge pull request #1303 from yamadashy/perf/lazy-load-minimatch\n\nperf(core): Optimize chunk merging and avoid redundant string split in grep tool",
          "timestamp": "2026-03-28T15:25:48+09:00",
          "tree_id": "27193e714780f9c03db88bfb560429b2f316edf4",
          "url": "https://github.com/yamadashy/repomix/commit/a801b60bcff81cd77e1f8efc431d9fc3460c5beb"
        },
        "date": 1774679356926,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "Repomix Pack (macOS)",
            "value": 2409,
            "range": "±335",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 2258ms, Q3: 2593ms\nAll times: 1893, 1988, 2084, 2118, 2190, 2258, 2314, 2363, 2370, 2398, 2409, 2459, 2491, 2496, 2503, 2593, 2717, 2915, 2977, 3082ms"
          },
          {
            "name": "Repomix Pack (Linux)",
            "value": 2928,
            "range": "±36",
            "unit": "ms",
            "extra": "Median of 10 runs\nQ1: 2905ms, Q3: 2941ms\nAll times: 2898, 2902, 2905, 2911, 2919, 2928, 2936, 2941, 2945, 3080ms"
          },
          {
            "name": "Repomix Pack (Windows)",
            "value": 3621,
            "range": "±146",
            "unit": "ms",
            "extra": "Median of 10 runs\nQ1: 3580ms, Q3: 3726ms\nAll times: 3532, 3560, 3580, 3587, 3597, 3621, 3626, 3726, 3729, 3792ms"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "koukun0120@gmail.com",
            "name": "Kazuki Yamada",
            "username": "yamadashy"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "c93b9ec6161d6d38f4520ea8778ff5dc51f54a49",
          "message": "Merge pull request #1329 from yamadashy/renovate/major-browser-major-dependencies\n\nchore(deps): update dependency jsdom to v29",
          "timestamp": "2026-03-28T16:01:06+09:00",
          "tree_id": "f73fc8d3f1cd31963386a905f3330c1b12c466c6",
          "url": "https://github.com/yamadashy/repomix/commit/c93b9ec6161d6d38f4520ea8778ff5dc51f54a49"
        },
        "date": 1774681533359,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "Repomix Pack (macOS)",
            "value": 1593,
            "range": "±190",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 1566ms, Q3: 1756ms\nAll times: 1528, 1552, 1552, 1559, 1561, 1566, 1568, 1571, 1577, 1587, 1593, 1629, 1673, 1701, 1723, 1756, 1791, 1911, 1918, 2031ms"
          },
          {
            "name": "Repomix Pack (Linux)",
            "value": 2950,
            "range": "±24",
            "unit": "ms",
            "extra": "Median of 10 runs\nQ1: 2932ms, Q3: 2956ms\nAll times: 2910, 2930, 2932, 2943, 2948, 2950, 2951, 2956, 2963, 2967ms"
          },
          {
            "name": "Repomix Pack (Windows)",
            "value": 3526,
            "range": "±35",
            "unit": "ms",
            "extra": "Median of 10 runs\nQ1: 3505ms, Q3: 3540ms\nAll times: 3490, 3496, 3505, 3506, 3507, 3526, 3533, 3540, 3560, 3680ms"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "koukun0120@gmail.com",
            "name": "Kazuki Yamada",
            "username": "yamadashy"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "b04bd936751cc4e271a3bb5604ce50d43e309d26",
          "message": "Merge pull request #1332 from yamadashy/renovate/docker-build-push-action-7.x\n\nchore(deps): update docker/build-push-action action to v7",
          "timestamp": "2026-03-28T16:09:12+09:00",
          "tree_id": "c0f510164667913a08d2180cb61afae35cb54796",
          "url": "https://github.com/yamadashy/repomix/commit/b04bd936751cc4e271a3bb5604ce50d43e309d26"
        },
        "date": 1774681893892,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "Repomix Pack (macOS)",
            "value": 1550,
            "range": "±172",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 1533ms, Q3: 1705ms\nAll times: 1505, 1513, 1516, 1522, 1525, 1533, 1533, 1535, 1537, 1546, 1550, 1551, 1556, 1559, 1581, 1705, 1737, 1776, 1780, 1801ms"
          },
          {
            "name": "Repomix Pack (Linux)",
            "value": 2884,
            "range": "±19",
            "unit": "ms",
            "extra": "Median of 10 runs\nQ1: 2876ms, Q3: 2895ms\nAll times: 2857, 2869, 2876, 2877, 2881, 2884, 2894, 2895, 2899, 2907ms"
          },
          {
            "name": "Repomix Pack (Windows)",
            "value": 3843,
            "range": "±348",
            "unit": "ms",
            "extra": "Median of 10 runs\nQ1: 3729ms, Q3: 4077ms\nAll times: 3701, 3719, 3729, 3733, 3734, 3843, 3876, 4077, 5138, 5901ms"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "koukun0120@gmail.com",
            "name": "Kazuki Yamada",
            "username": "yamadashy"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "d762d383a9107133ce81d0c4002099e0c6a3c84b",
          "message": "Merge pull request #1333 from yamadashy/renovate/docker-login-action-4.x\n\nchore(deps): update docker/login-action action to v4",
          "timestamp": "2026-03-28T16:09:29+09:00",
          "tree_id": "f97d21b5160dce4dcbf17bedc2f14ea63662eb7f",
          "url": "https://github.com/yamadashy/repomix/commit/d762d383a9107133ce81d0c4002099e0c6a3c84b"
        },
        "date": 1774682024071,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "Repomix Pack (macOS)",
            "value": 1590,
            "range": "±75",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 1565ms, Q3: 1640ms\nAll times: 1513, 1530, 1546, 1546, 1558, 1565, 1575, 1581, 1581, 1590, 1590, 1594, 1595, 1607, 1608, 1640, 1649, 1661, 1707, 1718ms"
          },
          {
            "name": "Repomix Pack (Linux)",
            "value": 2922,
            "range": "±23",
            "unit": "ms",
            "extra": "Median of 10 runs\nQ1: 2905ms, Q3: 2928ms\nAll times: 2892, 2895, 2905, 2909, 2917, 2922, 2927, 2928, 2930, 2967ms"
          },
          {
            "name": "Repomix Pack (Windows)",
            "value": 3918,
            "range": "±219",
            "unit": "ms",
            "extra": "Median of 10 runs\nQ1: 3850ms, Q3: 4069ms\nAll times: 3784, 3811, 3850, 3855, 3863, 3918, 3928, 4069, 4183, 4202ms"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "koukun0120@gmail.com",
            "name": "Kazuki Yamada",
            "username": "yamadashy"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "8c20d12bf3d0f79655fae7fb5a197eba1db68af7",
          "message": "Merge pull request #1340 from yamadashy/renovate/browser-non-major-dependencies\n\nchore(deps): update dependency @typescript/native-preview to ^7.0.0-dev.20260321.1",
          "timestamp": "2026-03-28T17:25:21+09:00",
          "tree_id": "a479c1810baeb3403bcee7b19aec1505ca3c51d2",
          "url": "https://github.com/yamadashy/repomix/commit/8c20d12bf3d0f79655fae7fb5a197eba1db68af7"
        },
        "date": 1774686498896,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "Repomix Pack (macOS)",
            "value": 1627,
            "range": "±58",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 1599ms, Q3: 1657ms\nAll times: 1544, 1547, 1587, 1593, 1594, 1599, 1615, 1617, 1623, 1627, 1627, 1634, 1638, 1646, 1654, 1657, 1733, 1746, 1901, 1980ms"
          },
          {
            "name": "Repomix Pack (Linux)",
            "value": 2880,
            "range": "±26",
            "unit": "ms",
            "extra": "Median of 10 runs\nQ1: 2864ms, Q3: 2890ms\nAll times: 2854, 2859, 2864, 2865, 2869, 2880, 2882, 2890, 2890, 2900ms"
          },
          {
            "name": "Repomix Pack (Windows)",
            "value": 3629,
            "range": "±47",
            "unit": "ms",
            "extra": "Median of 10 runs\nQ1: 3605ms, Q3: 3652ms\nAll times: 3585, 3595, 3605, 3605, 3609, 3629, 3645, 3652, 3661, 3727ms"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "koukun0120@gmail.com",
            "name": "Kazuki Yamada",
            "username": "yamadashy"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "4f7225b6a1994d8858776e62e4f3c8165f7e0296",
          "message": "Merge pull request #1341 from yamadashy/renovate/root-non-major-dependencies\n\nchore(deps): update dependency @typescript/native-preview to ^7.0.0-dev.20260321.1",
          "timestamp": "2026-03-28T17:25:46+09:00",
          "tree_id": "83ab560d4ef87a437b90d95a4e3eee0b842ecf08",
          "url": "https://github.com/yamadashy/repomix/commit/4f7225b6a1994d8858776e62e4f3c8165f7e0296"
        },
        "date": 1774686616316,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "Repomix Pack (macOS)",
            "value": 1721,
            "range": "±233",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 1603ms, Q3: 1836ms\nAll times: 1570, 1577, 1583, 1585, 1602, 1603, 1614, 1618, 1689, 1692, 1721, 1731, 1739, 1789, 1805, 1836, 1838, 1907, 2101, 2200ms"
          },
          {
            "name": "Repomix Pack (Linux)",
            "value": 2992,
            "range": "±12",
            "unit": "ms",
            "extra": "Median of 10 runs\nQ1: 2985ms, Q3: 2997ms\nAll times: 2971, 2977, 2985, 2991, 2991, 2992, 2995, 2997, 2997, 3045ms"
          },
          {
            "name": "Repomix Pack (Windows)",
            "value": 3430,
            "range": "±41",
            "unit": "ms",
            "extra": "Median of 10 runs\nQ1: 3395ms, Q3: 3436ms\nAll times: 3373, 3377, 3395, 3409, 3427, 3430, 3433, 3436, 3438, 3704ms"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "koukun0120@gmail.com",
            "name": "Kazuki Yamada",
            "username": "yamadashy"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "28f93e9357f73bb174a180ee9b634a0f18273eb0",
          "message": "Merge pull request #1338 from yamadashy/perf/skip-worker-pool-lightweight-v2\n\nperf(core): Skip worker pool for lightweight file processing",
          "timestamp": "2026-03-28T18:31:23+09:00",
          "tree_id": "ecada18b88b4e34671a8adf11133c157b8ac4302",
          "url": "https://github.com/yamadashy/repomix/commit/28f93e9357f73bb174a180ee9b634a0f18273eb0"
        },
        "date": 1774690385350,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "Repomix Pack (macOS)",
            "value": 1513,
            "range": "±65",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 1502ms, Q3: 1567ms\nAll times: 1474, 1482, 1496, 1496, 1501, 1502, 1505, 1511, 1511, 1512, 1513, 1513, 1518, 1552, 1562, 1567, 1575, 1575, 1601, 1611ms"
          },
          {
            "name": "Repomix Pack (Linux)",
            "value": 2937,
            "range": "±19",
            "unit": "ms",
            "extra": "Median of 10 runs\nQ1: 2929ms, Q3: 2948ms\nAll times: 2911, 2912, 2929, 2932, 2933, 2937, 2938, 2948, 2949, 2970ms"
          },
          {
            "name": "Repomix Pack (Windows)",
            "value": 3659,
            "range": "±326",
            "unit": "ms",
            "extra": "Median of 10 runs\nQ1: 3456ms, Q3: 3782ms\nAll times: 3407, 3419, 3456, 3512, 3623, 3659, 3717, 3782, 3978, 4624ms"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "koukun0120@gmail.com",
            "name": "Kazuki Yamada",
            "username": "yamadashy"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "fe6da909573d27eb0d0634ef858fe8731a620404",
          "message": "Merge pull request #1346 from yamadashy/perf/lazy-load-parallelize-cache\n\nperf(core): Lazy-load CLI actions, parallelize pipeline, and cache security config",
          "timestamp": "2026-03-28T20:44:04+09:00",
          "tree_id": "d3c2c70dc6c21dbe55688e76fc340078ec287807",
          "url": "https://github.com/yamadashy/repomix/commit/fe6da909573d27eb0d0634ef858fe8731a620404"
        },
        "date": 1774698359963,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "Repomix Pack (macOS)",
            "value": 1500,
            "range": "±162",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 1484ms, Q3: 1646ms\nAll times: 1456, 1457, 1466, 1480, 1481, 1484, 1484, 1484, 1486, 1491, 1500, 1507, 1520, 1550, 1598, 1646, 1698, 1796, 1840, 2195ms"
          },
          {
            "name": "Repomix Pack (Linux)",
            "value": 2734,
            "range": "±34",
            "unit": "ms",
            "extra": "Median of 10 runs\nQ1: 2709ms, Q3: 2743ms\nAll times: 2703, 2709, 2709, 2710, 2715, 2734, 2738, 2743, 2748, 2762ms"
          },
          {
            "name": "Repomix Pack (Windows)",
            "value": 3266,
            "range": "±44",
            "unit": "ms",
            "extra": "Median of 10 runs\nQ1: 3229ms, Q3: 3273ms\nAll times: 3213, 3222, 3229, 3234, 3246, 3266, 3272, 3273, 3280, 3296ms"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "koukun0120@gmail.com",
            "name": "Kazuki Yamada",
            "username": "yamadashy"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "80379dc528e831a71b32ec4bd76c11f6627d207a",
          "message": "Merge pull request #1347 from yamadashy/refactor/extract-review-agents\n\nrefactor(agents): Extract and enhance 6 reviewer agents",
          "timestamp": "2026-03-28T23:46:39+09:00",
          "tree_id": "b5e93d3e7b7573cfbccac67a1ede2b2ca0da8558",
          "url": "https://github.com/yamadashy/repomix/commit/80379dc528e831a71b32ec4bd76c11f6627d207a"
        },
        "date": 1774709328158,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "Repomix Pack (macOS)",
            "value": 1708,
            "range": "±264",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 1655ms, Q3: 1919ms\nAll times: 1555, 1557, 1625, 1629, 1637, 1655, 1655, 1668, 1677, 1703, 1708, 1711, 1735, 1776, 1883, 1919, 2080, 2124, 2192, 2318ms"
          },
          {
            "name": "Repomix Pack (Linux)",
            "value": 2591,
            "range": "±57",
            "unit": "ms",
            "extra": "Median of 10 runs\nQ1: 2584ms, Q3: 2641ms\nAll times: 2566, 2581, 2584, 2586, 2590, 2591, 2609, 2641, 2645, 2689ms"
          },
          {
            "name": "Repomix Pack (Windows)",
            "value": 4059,
            "range": "±208",
            "unit": "ms",
            "extra": "Median of 10 runs\nQ1: 3899ms, Q3: 4107ms\nAll times: 3882, 3885, 3899, 3904, 3969, 4059, 4086, 4107, 4112, 4133ms"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "koukun0120@gmail.com",
            "name": "Kazuki Yamada",
            "username": "yamadashy"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "bd9f343453da6fe6a194c7e9d96d9b2f55c83619",
          "message": "Merge pull request #1348 from yamadashy/perf/benchmark-interleave-extract-scripts\n\nperf(ci): Improve benchmark stability with interleaved execution",
          "timestamp": "2026-03-29T00:01:24+09:00",
          "tree_id": "34f04cc92b4f617dcf428850a28301983c221997",
          "url": "https://github.com/yamadashy/repomix/commit/bd9f343453da6fe6a194c7e9d96d9b2f55c83619"
        },
        "date": 1774710222870,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "Repomix Pack (macOS)",
            "value": 1478,
            "range": "±42",
            "unit": "ms",
            "extra": "Median of 30 runs\nQ1: 1453ms, Q3: 1495ms\nAll times: 1428, 1431, 1437, 1443, 1447, 1447, 1451, 1453, 1454, 1458, 1459, 1462, 1466, 1466, 1476, 1478, 1478, 1486, 1487, 1490, 1494, 1495, 1495, 1517, 1521, 1568, 1616, 1682, 1746, 1805ms"
          },
          {
            "name": "Repomix Pack (Linux)",
            "value": 2735,
            "range": "±41",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 2718ms, Q3: 2759ms\nAll times: 2689, 2703, 2708, 2713, 2717, 2718, 2719, 2719, 2722, 2730, 2735, 2743, 2749, 2757, 2758, 2759, 2759, 2764, 3188, 3193ms"
          },
          {
            "name": "Repomix Pack (Windows)",
            "value": 3172,
            "range": "±24",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 3160ms, Q3: 3184ms\nAll times: 3142, 3143, 3147, 3152, 3156, 3160, 3160, 3161, 3162, 3170, 3172, 3175, 3179, 3182, 3182, 3184, 3192, 3196, 3227, 3235ms"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "koukun0120@gmail.com",
            "name": "Kazuki Yamada",
            "username": "yamadashy"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "3e1fc1a4951a3c18780c94802159137797a61343",
          "message": "Merge pull request #1349 from yamadashy/fix/perf-benchmark-no-cancel\n\nfix(ci): Disable cancel-in-progress for perf benchmark",
          "timestamp": "2026-03-29T00:36:26+09:00",
          "tree_id": "d16f9e864be9c3f932098d3248103a25b820c5cf",
          "url": "https://github.com/yamadashy/repomix/commit/3e1fc1a4951a3c18780c94802159137797a61343"
        },
        "date": 1774712342673,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "Repomix Pack (macOS)",
            "value": 1494,
            "range": "±111",
            "unit": "ms",
            "extra": "Median of 30 runs\nQ1: 1463ms, Q3: 1574ms\nAll times: 1436, 1444, 1448, 1450, 1461, 1462, 1463, 1463, 1467, 1471, 1473, 1473, 1478, 1485, 1493, 1494, 1507, 1512, 1539, 1550, 1551, 1551, 1574, 1612, 1684, 1690, 1710, 1731, 1815, 1887ms"
          },
          {
            "name": "Repomix Pack (Linux)",
            "value": 2684,
            "range": "±19",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 2680ms, Q3: 2699ms\nAll times: 2664, 2668, 2669, 2675, 2678, 2680, 2680, 2681, 2682, 2683, 2684, 2687, 2688, 2690, 2696, 2699, 2699, 2700, 2707, 2709ms"
          },
          {
            "name": "Repomix Pack (Windows)",
            "value": 3294,
            "range": "±184",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 3252ms, Q3: 3436ms\nAll times: 3217, 3246, 3247, 3249, 3251, 3252, 3263, 3274, 3277, 3291, 3294, 3321, 3394, 3417, 3419, 3436, 3438, 3448, 3450, 3470ms"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "koukun0120@gmail.com",
            "name": "Kazuki Yamada",
            "username": "yamadashy"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "b21a85f69810745c34f2e88ff8e58b6dc86936b6",
          "message": "Merge pull request #1351 from yamadashy/chore/allow-deepwiki-mcp-firewall\n\nchore(devcontainer): Add mcp.deepwiki.com to firewall allowed domains",
          "timestamp": "2026-03-29T11:44:16+09:00",
          "tree_id": "09a10512938d41bd05d34215b06602419b3a9dad",
          "url": "https://github.com/yamadashy/repomix/commit/b21a85f69810745c34f2e88ff8e58b6dc86936b6"
        },
        "date": 1774752491316,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "Repomix Pack (macOS)",
            "value": 1534,
            "range": "±51",
            "unit": "ms",
            "extra": "Median of 30 runs\nQ1: 1505ms, Q3: 1556ms\nAll times: 1450, 1489, 1490, 1491, 1494, 1500, 1504, 1505, 1510, 1512, 1514, 1515, 1516, 1518, 1520, 1534, 1535, 1540, 1540, 1543, 1543, 1545, 1556, 1557, 1582, 1603, 1605, 1673, 1678, 1729ms"
          },
          {
            "name": "Repomix Pack (Linux)",
            "value": 2760,
            "range": "±18",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 2748ms, Q3: 2766ms\nAll times: 2727, 2730, 2737, 2747, 2748, 2748, 2748, 2753, 2753, 2755, 2760, 2762, 2764, 2764, 2766, 2766, 2773, 2775, 2782, 2790ms"
          },
          {
            "name": "Repomix Pack (Windows)",
            "value": 3184,
            "range": "±36",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 3169ms, Q3: 3205ms\nAll times: 3142, 3158, 3163, 3164, 3168, 3169, 3172, 3172, 3174, 3182, 3184, 3185, 3185, 3186, 3198, 3205, 3211, 3214, 3266, 3345ms"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "koukun0120@gmail.com",
            "name": "Kazuki Yamada",
            "username": "yamadashy"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "dbc7aeed9bbe6137eadf520bf322b3f12e30e2a7",
          "message": "Merge pull request #1353 from yamadashy/ci/bench-comment-autolink-commit-sha\n\nci(perf-benchmark): Enable GitHub autolink for commit SHAs in benchmark comments",
          "timestamp": "2026-03-29T21:27:06+09:00",
          "tree_id": "290818e6a5c5d291dce29cd57a7b78926782cd96",
          "url": "https://github.com/yamadashy/repomix/commit/dbc7aeed9bbe6137eadf520bf322b3f12e30e2a7"
        },
        "date": 1774787396383,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "Repomix Pack (macOS)",
            "value": 2752,
            "range": "±287",
            "unit": "ms",
            "extra": "Median of 30 runs\nQ1: 2619ms, Q3: 2906ms\nAll times: 2430, 2447, 2496, 2512, 2550, 2577, 2594, 2619, 2620, 2620, 2629, 2652, 2678, 2681, 2688, 2752, 2763, 2782, 2787, 2787, 2880, 2893, 2906, 2924, 2939, 3005, 3182, 3228, 3323, 3733ms"
          },
          {
            "name": "Repomix Pack (Linux)",
            "value": 2571,
            "range": "±26",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 2562ms, Q3: 2588ms\nAll times: 2540, 2546, 2549, 2555, 2562, 2562, 2566, 2566, 2568, 2570, 2571, 2572, 2575, 2577, 2579, 2588, 2594, 2599, 2607, 2633ms"
          },
          {
            "name": "Repomix Pack (Windows)",
            "value": 3178,
            "range": "±26",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 3163ms, Q3: 3189ms\nAll times: 3137, 3147, 3155, 3159, 3162, 3163, 3164, 3167, 3174, 3176, 3178, 3180, 3183, 3185, 3186, 3189, 3201, 3222, 3340, 3525ms"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "koukun0120@gmail.com",
            "name": "Kazuki Yamada",
            "username": "yamadashy"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "371920b2f2d6252d66e25ea841d7b9a797f570d6",
          "message": "Merge pull request #1350 from yamadashy/perf/swap-tiktoken-to-gpt-tokenizer\n\nperf(core): Replace tiktoken WASM with gpt-tokenizer",
          "timestamp": "2026-03-29T22:33:44+09:00",
          "tree_id": "2e34d5e069224d359b4a4b6c5ed748b17fe58f17",
          "url": "https://github.com/yamadashy/repomix/commit/371920b2f2d6252d66e25ea841d7b9a797f570d6"
        },
        "date": 1774791387973,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "Repomix Pack (macOS)",
            "value": 1551,
            "range": "±191",
            "unit": "ms",
            "extra": "Median of 30 runs\nQ1: 1488ms, Q3: 1679ms\nAll times: 1433, 1434, 1453, 1453, 1474, 1481, 1487, 1488, 1498, 1503, 1506, 1507, 1521, 1547, 1550, 1551, 1589, 1591, 1594, 1619, 1658, 1664, 1679, 1702, 1720, 1835, 1835, 1851, 1857, 1912ms"
          },
          {
            "name": "Repomix Pack (Linux)",
            "value": 2421,
            "range": "±22",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 2412ms, Q3: 2434ms\nAll times: 2400, 2405, 2408, 2410, 2412, 2412, 2417, 2418, 2420, 2421, 2421, 2424, 2425, 2432, 2434, 2434, 2436, 2436, 2437, 2439ms"
          },
          {
            "name": "Repomix Pack (Windows)",
            "value": 3100,
            "range": "±692",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 3003ms, Q3: 3695ms\nAll times: 2975, 2975, 2976, 2982, 2985, 3003, 3006, 3009, 3018, 3031, 3100, 3138, 3403, 3480, 3671, 3695, 3722, 3726, 3797, 3894ms"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "koukun0120@gmail.com",
            "name": "Kazuki Yamada",
            "username": "yamadashy"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "81fc9ebd9e094c97882a893f766e898c70dc3b2d",
          "message": "Merge pull request #1354 from yamadashy/chore/pr-resolve-outdated-auto-reply\n\nchore(agents): Skip confirmation and auto-reply on pr-resolve-outdated",
          "timestamp": "2026-03-29T23:08:07+09:00",
          "tree_id": "887b25858afed1fd09c61ab878862e899fe6a885",
          "url": "https://github.com/yamadashy/repomix/commit/81fc9ebd9e094c97882a893f766e898c70dc3b2d"
        },
        "date": 1774793407643,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "Repomix Pack (macOS)",
            "value": 1388,
            "range": "±75",
            "unit": "ms",
            "extra": "Median of 30 runs\nQ1: 1373ms, Q3: 1448ms\nAll times: 1361, 1362, 1369, 1369, 1369, 1369, 1370, 1373, 1374, 1377, 1381, 1381, 1383, 1383, 1388, 1388, 1390, 1391, 1396, 1396, 1413, 1431, 1448, 1451, 1469, 1477, 1481, 1651, 1665, 1726ms"
          },
          {
            "name": "Repomix Pack (Linux)",
            "value": 2354,
            "range": "±13",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 2345ms, Q3: 2358ms\nAll times: 2320, 2333, 2339, 2340, 2341, 2345, 2346, 2348, 2349, 2352, 2354, 2354, 2355, 2355, 2356, 2358, 2362, 2366, 2405, 2489ms"
          },
          {
            "name": "Repomix Pack (Windows)",
            "value": 2987,
            "range": "±37",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 2974ms, Q3: 3011ms\nAll times: 2965, 2967, 2970, 2971, 2972, 2974, 2977, 2978, 2980, 2986, 2987, 2994, 2995, 3002, 3011, 3011, 3017, 3017, 3022, 3041ms"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "koukun0120@gmail.com",
            "name": "Kazuki Yamada",
            "username": "yamadashy"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "e3b365232a25c8d8b33e5895107f9a990b632fbc",
          "message": "Merge pull request #1363 from yamadashy/claude/fix-bun-tests-Oj7mE",
          "timestamp": "2026-03-31T20:55:03+09:00",
          "tree_id": "bd3bfbb5764d6326f5c653410fe0df1c5dccfd6f",
          "url": "https://github.com/yamadashy/repomix/commit/e3b365232a25c8d8b33e5895107f9a990b632fbc"
        },
        "date": 1774958235148,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "Repomix Pack (macOS)",
            "value": 1413,
            "range": "±125",
            "unit": "ms",
            "extra": "Median of 30 runs\nQ1: 1364ms, Q3: 1489ms\nAll times: 1319, 1321, 1345, 1348, 1353, 1355, 1363, 1364, 1367, 1371, 1374, 1376, 1376, 1402, 1412, 1413, 1417, 1450, 1457, 1466, 1474, 1479, 1489, 1532, 1536, 1581, 1593, 1613, 1716, 1744ms"
          },
          {
            "name": "Repomix Pack (Linux)",
            "value": 2370,
            "range": "±9",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 2368ms, Q3: 2377ms\nAll times: 2338, 2349, 2357, 2358, 2361, 2368, 2369, 2369, 2370, 2370, 2370, 2373, 2374, 2377, 2377, 2377, 2379, 2384, 2445, 2533ms"
          },
          {
            "name": "Repomix Pack (Windows)",
            "value": 2902,
            "range": "±36",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 2887ms, Q3: 2923ms\nAll times: 2859, 2879, 2880, 2881, 2882, 2887, 2893, 2894, 2896, 2897, 2902, 2902, 2903, 2907, 2913, 2923, 2924, 2926, 2927, 2933ms"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "koukun0120@gmail.com",
            "name": "Kazuki Yamada",
            "username": "yamadashy"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "47d77f90d937b7811e1231bba959c27168cf3271",
          "message": "Merge pull request #1368 from yamadashy/chore/add-bench-scripts\n\nchore(cli): Add hyperfine benchmark scripts",
          "timestamp": "2026-03-31T22:38:23+09:00",
          "tree_id": "d01f292b6719a47293f7008d13f6bc172578827b",
          "url": "https://github.com/yamadashy/repomix/commit/47d77f90d937b7811e1231bba959c27168cf3271"
        },
        "date": 1774964578473,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "Repomix Pack (macOS)",
            "value": 1418,
            "range": "±68",
            "unit": "ms",
            "extra": "Median of 30 runs\nQ1: 1391ms, Q3: 1459ms\nAll times: 1356, 1357, 1364, 1364, 1374, 1377, 1386, 1391, 1396, 1398, 1406, 1410, 1411, 1417, 1417, 1418, 1420, 1430, 1430, 1432, 1438, 1446, 1459, 1461, 1467, 1479, 1490, 1547, 1561, 1711ms"
          },
          {
            "name": "Repomix Pack (Linux)",
            "value": 2386,
            "range": "±31",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 2366ms, Q3: 2397ms\nAll times: 2347, 2352, 2359, 2362, 2365, 2366, 2371, 2371, 2376, 2377, 2386, 2391, 2392, 2394, 2395, 2397, 2397, 2411, 2696, 2845ms"
          },
          {
            "name": "Repomix Pack (Windows)",
            "value": 3025,
            "range": "±103",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 3004ms, Q3: 3107ms\nAll times: 2957, 2959, 2977, 2984, 2986, 3004, 3004, 3018, 3022, 3024, 3025, 3026, 3034, 3040, 3073, 3107, 3119, 3128, 3161, 3175ms"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "koukun0120@gmail.com",
            "name": "Kazuki Yamada",
            "username": "yamadashy"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "c8f24b75550514c8c95d60fd2932a92b142f3bd3",
          "message": "Merge pull request #1359 from yamadashy/perf/overlap-security-processing-metrics\n\nperf(core): Overlap security check, file processing, and metrics with output generation",
          "timestamp": "2026-03-31T23:37:19+09:00",
          "tree_id": "d51c32ae3bb051cbab5da166b1ed2753ca9b7f8c",
          "url": "https://github.com/yamadashy/repomix/commit/c8f24b75550514c8c95d60fd2932a92b142f3bd3"
        },
        "date": 1774967998787,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "Repomix Pack (macOS)",
            "value": 2184,
            "range": "±264",
            "unit": "ms",
            "extra": "Median of 30 runs\nQ1: 2052ms, Q3: 2316ms\nAll times: 1761, 1802, 1822, 1852, 1906, 1960, 2010, 2052, 2078, 2090, 2097, 2116, 2156, 2159, 2161, 2184, 2230, 2260, 2264, 2278, 2282, 2288, 2316, 2329, 2337, 2346, 2423, 2501, 2630, 3034ms"
          },
          {
            "name": "Repomix Pack (Linux)",
            "value": 2361,
            "range": "±41",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 2339ms, Q3: 2380ms\nAll times: 2314, 2320, 2326, 2327, 2338, 2339, 2342, 2345, 2347, 2352, 2361, 2363, 2364, 2364, 2378, 2380, 2381, 2390, 2398, 2414ms"
          },
          {
            "name": "Repomix Pack (Windows)",
            "value": 2769,
            "range": "±42",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 2759ms, Q3: 2801ms\nAll times: 2711, 2739, 2742, 2754, 2757, 2759, 2760, 2761, 2764, 2766, 2769, 2771, 2772, 2782, 2785, 2801, 3361, 3488, 3493, 3637ms"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "koukun0120@gmail.com",
            "name": "Kazuki Yamada",
            "username": "yamadashy"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "cafbaab0a0697939b95383c06ef57630a8bee235",
          "message": "Merge pull request #1370 from yamadashy/chore/add-bench-cores-script",
          "timestamp": "2026-04-01T20:34:28+09:00",
          "tree_id": "dae0570ef11eedc81103597d342f179b6389fe29",
          "url": "https://github.com/yamadashy/repomix/commit/cafbaab0a0697939b95383c06ef57630a8bee235"
        },
        "date": 1775043451517,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "Repomix Pack (macOS)",
            "value": 1680,
            "range": "±411",
            "unit": "ms",
            "extra": "Median of 30 runs\nQ1: 1600ms, Q3: 2011ms\nAll times: 1411, 1459, 1490, 1514, 1532, 1551, 1582, 1600, 1601, 1604, 1617, 1618, 1622, 1632, 1646, 1680, 1681, 1706, 1759, 1813, 1827, 1980, 2011, 2018, 2069, 2074, 2076, 2081, 2097, 2104ms"
          },
          {
            "name": "Repomix Pack (Linux)",
            "value": 2245,
            "range": "±37",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 2235ms, Q3: 2272ms\nAll times: 2221, 2223, 2226, 2231, 2234, 2235, 2236, 2241, 2242, 2244, 2245, 2249, 2249, 2253, 2265, 2272, 2289, 2291, 2297, 2321ms"
          },
          {
            "name": "Repomix Pack (Windows)",
            "value": 3060,
            "range": "±64",
            "unit": "ms",
            "extra": "Median of 19 runs\nQ1: 3051ms, Q3: 3115ms\nAll times: 2971, 2987, 3007, 3047, 3051, 3056, 3056, 3057, 3057, 3060, 3064, 3064, 3090, 3102, 3115, 3120, 3123, 3130, 3294ms"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "koukun0120@gmail.com",
            "name": "Kazuki Yamada",
            "username": "yamadashy"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "729427f6ef4ed156877aac555dabde5ea0e02f5a",
          "message": "Merge pull request #1371 from yamadashy/dependabot/npm_and_yarn/npm_and_yarn-282a1442c2",
          "timestamp": "2026-04-01T20:35:20+09:00",
          "tree_id": "fc13a2683bc1565859520dd7b6a5a0e9c45db418",
          "url": "https://github.com/yamadashy/repomix/commit/729427f6ef4ed156877aac555dabde5ea0e02f5a"
        },
        "date": 1775043597019,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "Repomix Pack (macOS)",
            "value": 1591,
            "range": "±222",
            "unit": "ms",
            "extra": "Median of 30 runs\nQ1: 1538ms, Q3: 1760ms\nAll times: 1395, 1456, 1460, 1463, 1475, 1503, 1517, 1538, 1540, 1549, 1550, 1561, 1565, 1574, 1580, 1591, 1601, 1608, 1631, 1646, 1664, 1688, 1760, 1776, 1793, 1820, 1852, 1859, 1896, 1984ms"
          },
          {
            "name": "Repomix Pack (Linux)",
            "value": 2298,
            "range": "±25",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 2283ms, Q3: 2308ms\nAll times: 2268, 2269, 2274, 2276, 2282, 2283, 2290, 2291, 2292, 2293, 2298, 2298, 2299, 2300, 2300, 2308, 2315, 2321, 2345, 2360ms"
          },
          {
            "name": "Repomix Pack (Windows)",
            "value": 2683,
            "range": "±48",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 2675ms, Q3: 2723ms\nAll times: 2656, 2665, 2667, 2671, 2673, 2675, 2676, 2678, 2683, 2683, 2683, 2686, 2690, 2694, 2715, 2723, 2727, 2737, 2741, 2752ms"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "koukun0120@gmail.com",
            "name": "Kazuki Yamada",
            "username": "yamadashy"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "9d6e224a94df25c1bd06b23455296a70561266d8",
          "message": "Merge pull request #1356 from yamadashy/perf/cache-empty-dir-paths\n\nperf(core): Cache empty directory paths to avoid redundant file search",
          "timestamp": "2026-04-02T00:26:39+09:00",
          "tree_id": "9f39d41e3bdcf3870204b7a48ffc12e284484cde",
          "url": "https://github.com/yamadashy/repomix/commit/9d6e224a94df25c1bd06b23455296a70561266d8"
        },
        "date": 1775057322884,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "Repomix Pack (macOS)",
            "value": 1920,
            "range": "±321",
            "unit": "ms",
            "extra": "Median of 30 runs\nQ1: 1785ms, Q3: 2106ms\nAll times: 1603, 1675, 1682, 1684, 1705, 1764, 1768, 1785, 1806, 1823, 1880, 1887, 1894, 1896, 1905, 1920, 1922, 2009, 2053, 2057, 2066, 2086, 2106, 2138, 2161, 2230, 2259, 2281, 2406, 2505ms"
          },
          {
            "name": "Repomix Pack (Linux)",
            "value": 2274,
            "range": "±40",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 2256ms, Q3: 2296ms\nAll times: 2210, 2234, 2251, 2252, 2253, 2256, 2260, 2262, 2269, 2272, 2274, 2277, 2284, 2284, 2288, 2296, 2297, 2300, 2300, 2311ms"
          },
          {
            "name": "Repomix Pack (Windows)",
            "value": 2706,
            "range": "±20",
            "unit": "ms",
            "extra": "Median of 18 runs\nQ1: 2697ms, Q3: 2717ms\nAll times: 2657, 2670, 2677, 2679, 2697, 2700, 2701, 2704, 2706, 2706, 2709, 2711, 2716, 2717, 2722, 2735, 2738, 2768ms"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "koukun0120@gmail.com",
            "name": "Kazuki Yamada",
            "username": "yamadashy"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "03828983d04ccdbaaea75564f1ab01d253938baa",
          "message": "Merge pull request #1372 from yamadashy/perf/eliminate-child-process-in-default-action\n\nperf(cli): Eliminate child process in default action",
          "timestamp": "2026-04-03T13:12:14+09:00",
          "tree_id": "6717846d14036e1d092acd50947ab1721a5bcf47",
          "url": "https://github.com/yamadashy/repomix/commit/03828983d04ccdbaaea75564f1ab01d253938baa"
        },
        "date": 1775189671228,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "Repomix Pack (macOS)",
            "value": 1735,
            "range": "±160",
            "unit": "ms",
            "extra": "Median of 30 runs\nQ1: 1623ms, Q3: 1783ms\nAll times: 1305, 1348, 1362, 1369, 1548, 1574, 1613, 1623, 1637, 1646, 1657, 1660, 1673, 1714, 1722, 1735, 1736, 1738, 1741, 1746, 1749, 1767, 1783, 1791, 1793, 1797, 1798, 1804, 1848, 1979ms"
          },
          {
            "name": "Repomix Pack (Linux)",
            "value": 2023,
            "range": "±15",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 2015ms, Q3: 2030ms\nAll times: 1995, 2002, 2004, 2007, 2010, 2015, 2017, 2017, 2018, 2022, 2023, 2028, 2028, 2029, 2029, 2030, 2031, 2033, 2045, 2047ms"
          },
          {
            "name": "Repomix Pack (Windows)",
            "value": 3078,
            "range": "±38",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 3061ms, Q3: 3099ms\nAll times: 3024, 3044, 3045, 3047, 3056, 3061, 3062, 3063, 3064, 3065, 3078, 3090, 3092, 3095, 3097, 3099, 3105, 3106, 3124, 3148ms"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "koukun0120@gmail.com",
            "name": "Kazuki Yamada",
            "username": "yamadashy"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "b66286b5c00d1eb398a69c9decd986f64fd9e984",
          "message": "Merge pull request #1373 from yamadashy/perf/optimize-output-token-chunk-size\n\nperf(metrics): Reduce output token counting chunks from ~1000 to ~10",
          "timestamp": "2026-04-03T14:32:55+09:00",
          "tree_id": "5a5c23ebc4997b3a70c870ef69654796f9eaa147",
          "url": "https://github.com/yamadashy/repomix/commit/b66286b5c00d1eb398a69c9decd986f64fd9e984"
        },
        "date": 1775194528317,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "Repomix Pack (macOS)",
            "value": 1344,
            "range": "±168",
            "unit": "ms",
            "extra": "Median of 30 runs\nQ1: 1246ms, Q3: 1414ms\nAll times: 1157, 1164, 1182, 1214, 1226, 1226, 1245, 1246, 1251, 1254, 1273, 1275, 1312, 1327, 1339, 1344, 1349, 1380, 1384, 1387, 1391, 1405, 1414, 1457, 1477, 1570, 1584, 1741, 1770, 1777ms"
          },
          {
            "name": "Repomix Pack (Linux)",
            "value": 2032,
            "range": "±52",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 2014ms, Q3: 2066ms\nAll times: 1969, 1978, 1985, 1996, 2002, 2014, 2016, 2023, 2028, 2031, 2032, 2044, 2051, 2055, 2059, 2066, 2078, 2091, 2110, 2233ms"
          },
          {
            "name": "Repomix Pack (Windows)",
            "value": 2559,
            "range": "±55",
            "unit": "ms",
            "extra": "Median of 19 runs\nQ1: 2529ms, Q3: 2584ms\nAll times: 2460, 2493, 2503, 2518, 2529, 2544, 2545, 2545, 2553, 2559, 2562, 2564, 2568, 2570, 2584, 2585, 2639, 2681, 2703ms"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "koukun0120@gmail.com",
            "name": "Kazuki Yamada",
            "username": "yamadashy"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "d7a8979ca1fb344026ee22065279afe86c14125b",
          "message": "Merge pull request #1375 from yamadashy/perf/use-codeload-github-direct\n\nperf(git): Use codeload.github.com directly to skip 302 redirect",
          "timestamp": "2026-04-03T14:52:11+09:00",
          "tree_id": "f39c7776d27dd096dee674ac39f31238bb7265dc",
          "url": "https://github.com/yamadashy/repomix/commit/d7a8979ca1fb344026ee22065279afe86c14125b"
        },
        "date": 1775195666145,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "Repomix Pack (macOS)",
            "value": 1598,
            "range": "±200",
            "unit": "ms",
            "extra": "Median of 30 runs\nQ1: 1467ms, Q3: 1667ms\nAll times: 1212, 1227, 1285, 1315, 1349, 1412, 1465, 1467, 1468, 1471, 1495, 1498, 1562, 1590, 1594, 1598, 1600, 1621, 1642, 1642, 1649, 1651, 1667, 1740, 1793, 1843, 1933, 2094, 2151, 2243ms"
          },
          {
            "name": "Repomix Pack (Linux)",
            "value": 1945,
            "range": "±37",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 1931ms, Q3: 1968ms\nAll times: 1913, 1925, 1926, 1930, 1930, 1931, 1931, 1933, 1941, 1942, 1945, 1949, 1950, 1952, 1956, 1968, 1969, 1973, 1983, 1987ms"
          },
          {
            "name": "Repomix Pack (Windows)",
            "value": 2446,
            "range": "±69",
            "unit": "ms",
            "extra": "Median of 19 runs\nQ1: 2407ms, Q3: 2476ms\nAll times: 2387, 2387, 2391, 2396, 2407, 2413, 2422, 2437, 2441, 2446, 2453, 2458, 2463, 2468, 2476, 2486, 2501, 2539, 2877ms"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "koukun0120@gmail.com",
            "name": "Kazuki Yamada",
            "username": "yamadashy"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "a57938198c91dcdffd8c9488037ed37adbcc537b",
          "message": "Merge pull request #1374 from yamadashy/perf/warm-up-all-metrics-worker-threads\n\nperf(metrics): Warm up all metrics worker threads in parallel",
          "timestamp": "2026-04-03T16:47:20+09:00",
          "tree_id": "a80c32a0ea125766e87755bfd4676425f0e8a563",
          "url": "https://github.com/yamadashy/repomix/commit/a57938198c91dcdffd8c9488037ed37adbcc537b"
        },
        "date": 1775202575382,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "Repomix Pack (macOS)",
            "value": 1154,
            "range": "±84",
            "unit": "ms",
            "extra": "Median of 30 runs\nQ1: 1139ms, Q3: 1223ms\nAll times: 1081, 1098, 1120, 1122, 1124, 1126, 1131, 1139, 1139, 1140, 1141, 1144, 1145, 1148, 1152, 1154, 1160, 1165, 1170, 1178, 1196, 1208, 1223, 1227, 1234, 1242, 1257, 1263, 1371, 1715ms"
          },
          {
            "name": "Repomix Pack (Linux)",
            "value": 2055,
            "range": "±31",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 2045ms, Q3: 2076ms\nAll times: 2008, 2024, 2033, 2043, 2045, 2045, 2051, 2051, 2052, 2054, 2055, 2059, 2074, 2075, 2076, 2076, 2080, 2082, 2086, 2117ms"
          },
          {
            "name": "Repomix Pack (Windows)",
            "value": 2425,
            "range": "±24",
            "unit": "ms",
            "extra": "Median of 19 runs\nQ1: 2413ms, Q3: 2437ms\nAll times: 2396, 2404, 2404, 2405, 2413, 2414, 2420, 2420, 2423, 2425, 2426, 2429, 2434, 2436, 2437, 2442, 2444, 2451, 2483ms"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "koukun0120@gmail.com",
            "name": "Kazuki Yamada",
            "username": "yamadashy"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "2a16edefa163b84f007671ca64330a0f66757b63",
          "message": "Merge pull request #1380 from yamadashy/perf/batch-security-check-tasks\n\nperf(security): Batch security check tasks to reduce IPC overhead",
          "timestamp": "2026-04-04T00:56:53+09:00",
          "tree_id": "8f7ec3a0e4c7089a5894a97423abada05fca30a3",
          "url": "https://github.com/yamadashy/repomix/commit/2a16edefa163b84f007671ca64330a0f66757b63"
        },
        "date": 1775231932998,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "Repomix Pack (macOS)",
            "value": 1129,
            "range": "±35",
            "unit": "ms",
            "extra": "Median of 30 runs\nQ1: 1113ms, Q3: 1148ms\nAll times: 1094, 1102, 1102, 1107, 1108, 1109, 1112, 1113, 1118, 1119, 1119, 1121, 1124, 1127, 1129, 1129, 1129, 1133, 1135, 1138, 1140, 1143, 1148, 1152, 1159, 1169, 1212, 1280, 1297, 1350ms"
          },
          {
            "name": "Repomix Pack (Linux)",
            "value": 1930,
            "range": "±21",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 1924ms, Q3: 1945ms\nAll times: 1912, 1912, 1914, 1915, 1917, 1924, 1925, 1927, 1928, 1929, 1930, 1930, 1931, 1933, 1943, 1945, 1945, 1947, 1949, 1954ms"
          },
          {
            "name": "Repomix Pack (Windows)",
            "value": 2394,
            "range": "±55",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 2376ms, Q3: 2431ms\nAll times: 2331, 2342, 2366, 2368, 2371, 2376, 2378, 2381, 2390, 2391, 2394, 2396, 2404, 2415, 2426, 2431, 2465, 2467, 2478, 2480ms"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "koukun0120@gmail.com",
            "name": "Kazuki Yamada",
            "username": "yamadashy"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "90c79661f6b6110bbb47885ef537a804fdf29b33",
          "message": "Merge pull request #1383 from yamadashy/renovate/anthropics-claude-code-action-1.x\n\nchore(deps): update anthropics/claude-code-action action to v1.0.81",
          "timestamp": "2026-04-04T19:31:23+09:00",
          "tree_id": "7d91b2568eec2d8eda55331caf9ec56046dc6b58",
          "url": "https://github.com/yamadashy/repomix/commit/90c79661f6b6110bbb47885ef537a804fdf29b33"
        },
        "date": 1775298937117,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "Repomix Pack (macOS)",
            "value": 1220,
            "range": "±135",
            "unit": "ms",
            "extra": "Median of 30 runs\nQ1: 1170ms, Q3: 1305ms\nAll times: 1133, 1148, 1152, 1158, 1163, 1164, 1166, 1170, 1176, 1191, 1196, 1204, 1210, 1210, 1215, 1220, 1226, 1233, 1250, 1273, 1275, 1302, 1305, 1330, 1364, 1386, 1455, 1516, 1619, 1714ms"
          },
          {
            "name": "Repomix Pack (Linux)",
            "value": 2006,
            "range": "±24",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 1995ms, Q3: 2019ms\nAll times: 1973, 1985, 1986, 1989, 1992, 1995, 2000, 2001, 2001, 2002, 2006, 2007, 2009, 2012, 2018, 2019, 2030, 2033, 2039, 2050ms"
          },
          {
            "name": "Repomix Pack (Windows)",
            "value": 2401,
            "range": "±25",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 2395ms, Q3: 2420ms\nAll times: 2366, 2383, 2387, 2393, 2394, 2395, 2398, 2398, 2399, 2399, 2401, 2405, 2409, 2414, 2417, 2420, 2427, 2437, 2451, 2457ms"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "koukun0120@gmail.com",
            "name": "Kazuki Yamada",
            "username": "yamadashy"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "8807d5f21ea65e437b18194e44e320620642df51",
          "message": "Merge pull request #1386 from yamadashy/renovate/codecov-codecov-action-5.x\n\nchore(deps): update codecov/codecov-action action to v5.5.4",
          "timestamp": "2026-04-04T19:32:43+09:00",
          "tree_id": "782aaa9c63d3edb9fb6553da8ff052053e589684",
          "url": "https://github.com/yamadashy/repomix/commit/8807d5f21ea65e437b18194e44e320620642df51"
        },
        "date": 1775299097985,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "Repomix Pack (macOS)",
            "value": 1158,
            "range": "±42",
            "unit": "ms",
            "extra": "Median of 30 runs\nQ1: 1142ms, Q3: 1184ms\nAll times: 1125, 1127, 1129, 1130, 1138, 1141, 1141, 1142, 1145, 1145, 1150, 1153, 1155, 1157, 1157, 1158, 1158, 1160, 1170, 1172, 1177, 1180, 1184, 1207, 1272, 1309, 1310, 1332, 1417, 1556ms"
          },
          {
            "name": "Repomix Pack (Linux)",
            "value": 1913,
            "range": "±25",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 1904ms, Q3: 1929ms\nAll times: 1897, 1897, 1901, 1901, 1903, 1904, 1907, 1910, 1911, 1911, 1913, 1920, 1922, 1924, 1924, 1929, 1932, 2120, 2159, 2286ms"
          },
          {
            "name": "Repomix Pack (Windows)",
            "value": 2957,
            "range": "±47",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 2934ms, Q3: 2981ms\nAll times: 2869, 2901, 2911, 2927, 2927, 2934, 2941, 2945, 2948, 2952, 2957, 2957, 2960, 2973, 2978, 2981, 2983, 2986, 2994, 3001ms"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "koukun0120@gmail.com",
            "name": "Kazuki Yamada",
            "username": "yamadashy"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "a91b529fa67a1ff9ed389f7ec7488c57a0b06bd2",
          "message": "Merge pull request #1388 from yamadashy/renovate/root-non-major-dependencies\n\nfix(deps): update root non-major dependencies",
          "timestamp": "2026-04-04T19:57:02+09:00",
          "tree_id": "afc4d4066ece15ba6e32a1d5bb6211c53e1593dd",
          "url": "https://github.com/yamadashy/repomix/commit/a91b529fa67a1ff9ed389f7ec7488c57a0b06bd2"
        },
        "date": 1775300391760,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "Repomix Pack (macOS)",
            "value": 1167,
            "range": "±70",
            "unit": "ms",
            "extra": "Median of 30 runs\nQ1: 1142ms, Q3: 1212ms\nAll times: 1113, 1119, 1121, 1125, 1127, 1138, 1139, 1142, 1143, 1146, 1147, 1148, 1149, 1156, 1165, 1167, 1180, 1181, 1181, 1182, 1193, 1205, 1212, 1216, 1258, 1279, 1319, 1346, 1452, 1543ms"
          },
          {
            "name": "Repomix Pack (Linux)",
            "value": 2080,
            "range": "±45",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 2054ms, Q3: 2099ms\nAll times: 2026, 2027, 2045, 2052, 2053, 2054, 2054, 2056, 2057, 2071, 2080, 2080, 2086, 2089, 2089, 2099, 2100, 2110, 2122, 2132ms"
          },
          {
            "name": "Repomix Pack (Windows)",
            "value": 2525,
            "range": "±40",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 2508ms, Q3: 2548ms\nAll times: 2479, 2483, 2486, 2496, 2506, 2508, 2512, 2513, 2513, 2524, 2525, 2530, 2534, 2540, 2547, 2548, 2614, 2655, 2691, 3076ms"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "koukun0120@gmail.com",
            "name": "Kazuki Yamada",
            "username": "yamadashy"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "5bd07940f995c100ac0153e5e550f584cc664336",
          "message": "Merge pull request #1385 from yamadashy/renovate/browser-non-major-dependencies\n\nchore(deps): update browser non-major dependencies",
          "timestamp": "2026-04-04T19:57:28+09:00",
          "tree_id": "959038f5f9a7618819ed73ec6a14aef2e31621aa",
          "url": "https://github.com/yamadashy/repomix/commit/5bd07940f995c100ac0153e5e550f584cc664336"
        },
        "date": 1775300523098,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "Repomix Pack (macOS)",
            "value": 1568,
            "range": "±183",
            "unit": "ms",
            "extra": "Median of 30 runs\nQ1: 1450ms, Q3: 1633ms\nAll times: 1314, 1316, 1325, 1342, 1380, 1435, 1438, 1450, 1475, 1478, 1499, 1507, 1532, 1552, 1558, 1568, 1576, 1591, 1611, 1611, 1611, 1618, 1633, 1655, 1766, 1779, 1784, 1865, 1999, 2117ms"
          },
          {
            "name": "Repomix Pack (Linux)",
            "value": 2110,
            "range": "±43",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 2079ms, Q3: 2122ms\nAll times: 2051, 2061, 2071, 2073, 2076, 2079, 2089, 2096, 2109, 2110, 2110, 2114, 2118, 2119, 2120, 2122, 2127, 2131, 2178, 2215ms"
          },
          {
            "name": "Repomix Pack (Windows)",
            "value": 2537,
            "range": "±78",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 2491ms, Q3: 2569ms\nAll times: 2469, 2479, 2488, 2489, 2489, 2491, 2491, 2493, 2505, 2530, 2537, 2542, 2543, 2564, 2567, 2569, 2580, 2581, 2584, 2598ms"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "koukun0120@gmail.com",
            "name": "Kazuki Yamada",
            "username": "yamadashy"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "99535ffa925ae28e8529ba7da439c672b60fe728",
          "message": "Merge pull request #1390 from yamadashy/dependabot/npm_and_yarn/npm_and_yarn-d44e5332ed\n\nchore(deps): bump the npm_and_yarn group across 3 directories with 2 updates",
          "timestamp": "2026-04-04T21:00:38+09:00",
          "tree_id": "6b739110aa664f1f6b901ba50de51c00057054e0",
          "url": "https://github.com/yamadashy/repomix/commit/99535ffa925ae28e8529ba7da439c672b60fe728"
        },
        "date": 1775304206216,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "Repomix Pack (macOS)",
            "value": 1652,
            "range": "±218",
            "unit": "ms",
            "extra": "Median of 30 runs\nQ1: 1560ms, Q3: 1778ms\nAll times: 1349, 1354, 1395, 1451, 1473, 1522, 1558, 1560, 1569, 1586, 1598, 1625, 1634, 1644, 1647, 1652, 1656, 1662, 1689, 1718, 1733, 1735, 1778, 1781, 1801, 1883, 1890, 1988, 2019, 2032ms"
          },
          {
            "name": "Repomix Pack (Linux)",
            "value": 2002,
            "range": "±47",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 1983ms, Q3: 2030ms\nAll times: 1955, 1968, 1970, 1971, 1978, 1983, 1991, 1992, 1996, 2000, 2002, 2003, 2005, 2006, 2009, 2030, 2030, 2054, 2060, 2069ms"
          },
          {
            "name": "Repomix Pack (Windows)",
            "value": 2498,
            "range": "±142",
            "unit": "ms",
            "extra": "Median of 19 runs\nQ1: 2455ms, Q3: 2597ms\nAll times: 2423, 2436, 2440, 2452, 2455, 2456, 2465, 2481, 2495, 2498, 2507, 2536, 2558, 2572, 2597, 2604, 2607, 2630, 2719ms"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "koukun0120@gmail.com",
            "name": "Kazuki Yamada",
            "username": "yamadashy"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "2accd6aaf11b9f2de5b333444f64a624ca058f05",
          "message": "Merge pull request #1392 from yamadashy/perf/skip-binary-files-during-archive-extraction\n\nperf(core): Skip binary files during GitHub archive tar extraction",
          "timestamp": "2026-04-04T23:42:04+09:00",
          "tree_id": "aac69fe35bca3a2fe80588dbb4fb5d7ba2d061eb",
          "url": "https://github.com/yamadashy/repomix/commit/2accd6aaf11b9f2de5b333444f64a624ca058f05"
        },
        "date": 1775313872007,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "Repomix Pack (macOS)",
            "value": 1227,
            "range": "±160",
            "unit": "ms",
            "extra": "Median of 30 runs\nQ1: 1199ms, Q3: 1359ms\nAll times: 1118, 1177, 1178, 1179, 1179, 1183, 1190, 1199, 1202, 1205, 1207, 1210, 1217, 1220, 1221, 1227, 1232, 1236, 1263, 1308, 1324, 1356, 1359, 1363, 1370, 1372, 1398, 1424, 1492, 1525ms"
          },
          {
            "name": "Repomix Pack (Linux)",
            "value": 1996,
            "range": "±43",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 1983ms, Q3: 2026ms\nAll times: 1960, 1964, 1979, 1982, 1982, 1983, 1985, 1987, 1988, 1989, 1996, 2007, 2009, 2011, 2022, 2026, 2031, 2041, 2049, 2381ms"
          },
          {
            "name": "Repomix Pack (Windows)",
            "value": 2538,
            "range": "±97",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 2495ms, Q3: 2592ms\nAll times: 2446, 2447, 2462, 2470, 2489, 2495, 2502, 2517, 2522, 2522, 2538, 2539, 2540, 2566, 2586, 2592, 2619, 2661, 2726, 3614ms"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "koukun0120@gmail.com",
            "name": "Kazuki Yamada",
            "username": "yamadashy"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "2f561979bdc949a477701d81dc5a294e599d7d4e",
          "message": "Merge pull request #1401 from yamadashy/perf/lazy-load-encoding-libs\n\nperf(core): Lazy-load jschardet and iconv-lite in fileRead",
          "timestamp": "2026-04-05T14:59:00+09:00",
          "tree_id": "d5c4db038ded78398816c28e9056538529364c0e",
          "url": "https://github.com/yamadashy/repomix/commit/2f561979bdc949a477701d81dc5a294e599d7d4e"
        },
        "date": 1775368926014,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "Repomix Pack (macOS)",
            "value": 1149,
            "range": "±65",
            "unit": "ms",
            "extra": "Median of 30 runs\nQ1: 1141ms, Q3: 1206ms\nAll times: 1093, 1120, 1125, 1126, 1136, 1140, 1140, 1141, 1142, 1142, 1142, 1142, 1143, 1146, 1149, 1149, 1155, 1168, 1169, 1176, 1179, 1195, 1206, 1218, 1235, 1242, 1313, 1322, 1376, 1460ms"
          },
          {
            "name": "Repomix Pack (Linux)",
            "value": 2104,
            "range": "±43",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 2088ms, Q3: 2131ms\nAll times: 2027, 2068, 2077, 2083, 2086, 2088, 2094, 2095, 2101, 2104, 2104, 2106, 2108, 2108, 2122, 2131, 2132, 2206, 2444, 2491ms"
          },
          {
            "name": "Repomix Pack (Windows)",
            "value": 2506,
            "range": "±165",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 2487ms, Q3: 2652ms\nAll times: 2413, 2428, 2442, 2481, 2485, 2487, 2496, 2497, 2498, 2500, 2506, 2521, 2561, 2562, 2641, 2652, 2721, 2725, 3006, 3305ms"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "koukun0120@gmail.com",
            "name": "Kazuki Yamada",
            "username": "yamadashy"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "4acbbc07838d4dcae53b5975211b33ba6c3c17a3",
          "message": "Merge pull request #1400 from yamadashy/perf/eliminate-stat-syscall\n\nperf(core): Eliminate redundant stat() syscall in fileRead",
          "timestamp": "2026-04-05T15:05:20+09:00",
          "tree_id": "122c8bccd1417c1c0eb091821027577c4f26e387",
          "url": "https://github.com/yamadashy/repomix/commit/4acbbc07838d4dcae53b5975211b33ba6c3c17a3"
        },
        "date": 1775369264346,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "Repomix Pack (macOS)",
            "value": 1754,
            "range": "±290",
            "unit": "ms",
            "extra": "Median of 30 runs\nQ1: 1674ms, Q3: 1964ms\nAll times: 1427, 1479, 1492, 1509, 1519, 1573, 1664, 1674, 1700, 1703, 1716, 1721, 1722, 1733, 1752, 1754, 1756, 1766, 1822, 1822, 1832, 1834, 1964, 1988, 1989, 1990, 2062, 2093, 2159, 2166ms"
          },
          {
            "name": "Repomix Pack (Linux)",
            "value": 1906,
            "range": "±28",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 1896ms, Q3: 1924ms\nAll times: 1858, 1860, 1884, 1890, 1894, 1896, 1898, 1902, 1904, 1906, 1906, 1915, 1919, 1920, 1924, 1924, 1927, 1930, 1940, 1942ms"
          },
          {
            "name": "Repomix Pack (Windows)",
            "value": 2441,
            "range": "±221",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 2408ms, Q3: 2629ms\nAll times: 2382, 2390, 2395, 2396, 2403, 2408, 2412, 2415, 2423, 2433, 2441, 2441, 2450, 2451, 2455, 2629, 2789, 3071, 3142, 3412ms"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "koukun0120@gmail.com",
            "name": "Kazuki Yamada",
            "username": "yamadashy"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "a96b21275d05452869b00384213a1cfa81d5278e",
          "message": "Merge pull request #1407 from yamadashy/chore/add-ci-path-filters\n\nchore(ci): Add paths-ignore to CI workflow triggers",
          "timestamp": "2026-04-05T22:13:27+09:00",
          "tree_id": "f9d3514a163001d03144db352cb480258c3d514d",
          "url": "https://github.com/yamadashy/repomix/commit/a96b21275d05452869b00384213a1cfa81d5278e"
        },
        "date": 1775394971410,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "Repomix Pack (macOS)",
            "value": 1231,
            "range": "±119",
            "unit": "ms",
            "extra": "Median of 30 runs\nQ1: 1158ms, Q3: 1277ms\nAll times: 1131, 1134, 1137, 1140, 1148, 1151, 1157, 1158, 1161, 1168, 1177, 1199, 1210, 1212, 1214, 1231, 1231, 1241, 1242, 1253, 1258, 1263, 1277, 1280, 1291, 1302, 1311, 1324, 1379, 1408ms"
          },
          {
            "name": "Repomix Pack (Linux)",
            "value": 2066,
            "range": "±31",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 2060ms, Q3: 2091ms\nAll times: 2030, 2043, 2052, 2056, 2060, 2060, 2060, 2062, 2064, 2065, 2066, 2068, 2070, 2074, 2084, 2091, 2093, 2095, 2098, 2099ms"
          },
          {
            "name": "Repomix Pack (Windows)",
            "value": 2761,
            "range": "±515",
            "unit": "ms",
            "extra": "Median of 19 runs\nQ1: 2643ms, Q3: 3158ms\nAll times: 2522, 2598, 2618, 2631, 2643, 2661, 2664, 2698, 2721, 2761, 2886, 3131, 3150, 3156, 3158, 3206, 3343, 3355, 3912ms"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "koukun0120@gmail.com",
            "name": "Kazuki Yamada",
            "username": "yamadashy"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "dc23e80f991460af944c29646e82dc53cb442619",
          "message": "Merge pull request #1406 from yamadashy/chore/add-pr-address-feedback-command\n\nchore(agents): Add unified pr-address-feedback command",
          "timestamp": "2026-04-05T22:32:15+09:00",
          "tree_id": "319e9f41b7e1d0872dd40449902d546c85acb555",
          "url": "https://github.com/yamadashy/repomix/commit/dc23e80f991460af944c29646e82dc53cb442619"
        },
        "date": 1775396112253,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "Repomix Pack (macOS)",
            "value": 1485,
            "range": "±192",
            "unit": "ms",
            "extra": "Median of 30 runs\nQ1: 1390ms, Q3: 1582ms\nAll times: 1237, 1286, 1287, 1288, 1322, 1357, 1367, 1390, 1396, 1413, 1417, 1423, 1427, 1438, 1482, 1485, 1490, 1497, 1514, 1542, 1549, 1561, 1582, 1586, 1587, 1614, 1687, 1736, 1784, 2288ms"
          },
          {
            "name": "Repomix Pack (Linux)",
            "value": 2053,
            "range": "±26",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 2035ms, Q3: 2061ms\nAll times: 1990, 1998, 2009, 2013, 2029, 2035, 2037, 2041, 2044, 2044, 2053, 2053, 2056, 2057, 2058, 2061, 2071, 2077, 2106, 2144ms"
          },
          {
            "name": "Repomix Pack (Windows)",
            "value": 2453,
            "range": "±216",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 2439ms, Q3: 2655ms\nAll times: 2417, 2424, 2428, 2430, 2432, 2439, 2440, 2441, 2442, 2451, 2453, 2454, 2456, 2464, 2466, 2655, 2660, 2699, 2718, 2989ms"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "koukun0120@gmail.com",
            "name": "Kazuki Yamada",
            "username": "yamadashy"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "55997367550976fb820ddb4fcb651fea887b926e",
          "message": "Merge pull request #1408 from yamadashy/chore/split-ci-workflow\n\nchore(ci): Split monolithic ci.yml into separate workflow files",
          "timestamp": "2026-04-05T22:43:53+09:00",
          "tree_id": "fa2003198ac3b49ad0726023d205012f9214fff9",
          "url": "https://github.com/yamadashy/repomix/commit/55997367550976fb820ddb4fcb651fea887b926e"
        },
        "date": 1775396818804,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "Repomix Pack (macOS)",
            "value": 1235,
            "range": "±78",
            "unit": "ms",
            "extra": "Median of 30 runs\nQ1: 1210ms, Q3: 1288ms\nAll times: 1179, 1186, 1192, 1195, 1203, 1207, 1208, 1210, 1217, 1218, 1220, 1223, 1230, 1230, 1231, 1235, 1236, 1238, 1240, 1242, 1247, 1287, 1288, 1309, 1317, 1324, 1404, 1415, 1507, 1776ms"
          },
          {
            "name": "Repomix Pack (Linux)",
            "value": 2104,
            "range": "±18",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 2097ms, Q3: 2115ms\nAll times: 2068, 2070, 2087, 2087, 2092, 2097, 2099, 2100, 2101, 2104, 2104, 2107, 2107, 2109, 2111, 2115, 2123, 2128, 2134, 2159ms"
          },
          {
            "name": "Repomix Pack (Windows)",
            "value": 2657,
            "range": "±56",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 2649ms, Q3: 2705ms\nAll times: 2597, 2620, 2627, 2627, 2635, 2649, 2650, 2652, 2652, 2656, 2657, 2657, 2663, 2675, 2700, 2705, 2718, 2926, 3299, 3349ms"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "koukun0120@gmail.com",
            "name": "Kazuki Yamada",
            "username": "yamadashy"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "9d5b92822c40aa6a78c0300e7f9870fe2eced4f1",
          "message": "Merge pull request #1409 from yamadashy/perf/reduce-worker-thread-contention\n\nperf(core): Reduce worker thread contention for faster pipeline execution",
          "timestamp": "2026-04-06T01:36:14+09:00",
          "tree_id": "582d03543ef231440d987994c1cd377416b22793",
          "url": "https://github.com/yamadashy/repomix/commit/9d5b92822c40aa6a78c0300e7f9870fe2eced4f1"
        },
        "date": 1775407129711,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "Repomix Pack (macOS)",
            "value": 1156,
            "range": "±90",
            "unit": "ms",
            "extra": "Median of 30 runs\nQ1: 1134ms, Q3: 1224ms\nAll times: 1100, 1124, 1126, 1129, 1129, 1132, 1132, 1134, 1136, 1138, 1139, 1139, 1145, 1147, 1156, 1156, 1158, 1165, 1167, 1179, 1181, 1214, 1224, 1237, 1240, 1243, 1258, 1271, 1308, 1419ms"
          },
          {
            "name": "Repomix Pack (Linux)",
            "value": 1992,
            "range": "±32",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 1974ms, Q3: 2006ms\nAll times: 1951, 1964, 1964, 1968, 1971, 1974, 1982, 1984, 1986, 1990, 1992, 1993, 2003, 2004, 2004, 2006, 2020, 2020, 2024, 2032ms"
          },
          {
            "name": "Repomix Pack (Windows)",
            "value": 2471,
            "range": "±34",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 2448ms, Q3: 2482ms\nAll times: 2419, 2440, 2443, 2447, 2447, 2448, 2454, 2459, 2462, 2465, 2471, 2472, 2473, 2474, 2476, 2482, 2495, 2498, 2514, 2527ms"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "koukun0120@gmail.com",
            "name": "Kazuki Yamada",
            "username": "yamadashy"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "ffe67700293394d90da29ef7cccb118ea0dff280",
          "message": "Merge pull request #1411 from yamadashy/perf/batch-metrics-token-counting\n\nperf(metrics): Batch token counting IPC to reduce worker round-trip overhead",
          "timestamp": "2026-04-06T14:37:34+09:00",
          "tree_id": "a425ca19a17d6c4d64b9928e91587add0f6311f7",
          "url": "https://github.com/yamadashy/repomix/commit/ffe67700293394d90da29ef7cccb118ea0dff280"
        },
        "date": 1775453988200,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "Repomix Pack (macOS)",
            "value": 1564,
            "range": "±179",
            "unit": "ms",
            "extra": "Median of 30 runs\nQ1: 1471ms, Q3: 1650ms\nAll times: 1393, 1406, 1419, 1440, 1454, 1455, 1456, 1471, 1476, 1478, 1508, 1516, 1534, 1539, 1539, 1564, 1569, 1574, 1590, 1595, 1636, 1639, 1650, 1699, 1712, 1718, 1730, 1800, 1913, 2027ms"
          },
          {
            "name": "Repomix Pack (Linux)",
            "value": 1991,
            "range": "±60",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 1948ms, Q3: 2008ms\nAll times: 1891, 1903, 1910, 1934, 1941, 1948, 1949, 1968, 1985, 1987, 1991, 1993, 1995, 1996, 2001, 2008, 2020, 2026, 2033, 2042ms"
          },
          {
            "name": "Repomix Pack (Windows)",
            "value": 2349,
            "range": "±47",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 2325ms, Q3: 2372ms\nAll times: 2277, 2283, 2306, 2322, 2325, 2325, 2327, 2332, 2334, 2341, 2349, 2350, 2360, 2361, 2367, 2372, 2385, 2401, 2402, 2432ms"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "koukun0120@gmail.com",
            "name": "Kazuki Yamada",
            "username": "yamadashy"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "01f5c1a8dcdf328e56a4470e49899a85390cf42f",
          "message": "Merge pull request #1413 from yamadashy/docs/remove-tiktoken-references\n\ndocs(core): Replace tiktoken references with gpt-tokenizer",
          "timestamp": "2026-04-06T15:37:39+09:00",
          "tree_id": "29e2b3a3fb48f532c14c1fb480184579f21e4eb7",
          "url": "https://github.com/yamadashy/repomix/commit/01f5c1a8dcdf328e56a4470e49899a85390cf42f"
        },
        "date": 1775457835530,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "Repomix Pack (macOS)",
            "value": 1384,
            "range": "±205",
            "unit": "ms",
            "extra": "Median of 30 runs\nQ1: 1262ms, Q3: 1467ms\nAll times: 1160, 1163, 1227, 1230, 1247, 1249, 1261, 1262, 1277, 1294, 1306, 1327, 1343, 1355, 1383, 1384, 1394, 1406, 1410, 1414, 1450, 1452, 1467, 1484, 1495, 1621, 1683, 1688, 1729, 1834ms"
          },
          {
            "name": "Repomix Pack (Linux)",
            "value": 1865,
            "range": "±53",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 1846ms, Q3: 1899ms\nAll times: 1818, 1825, 1827, 1840, 1842, 1846, 1856, 1857, 1860, 1862, 1865, 1875, 1876, 1885, 1886, 1899, 1907, 1912, 1935, 2057ms"
          },
          {
            "name": "Repomix Pack (Windows)",
            "value": 2363,
            "range": "±55",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 2348ms, Q3: 2403ms\nAll times: 2280, 2311, 2334, 2338, 2340, 2348, 2352, 2355, 2357, 2358, 2363, 2364, 2368, 2370, 2379, 2403, 2408, 2454, 2671, 3003ms"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "koukun0120@gmail.com",
            "name": "Kazuki Yamada",
            "username": "yamadashy"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "c20457164b816ba3a96cc91ca409647cecb40548",
          "message": "Merge pull request #1415 from yamadashy/perf/increase-output-chunk-size\n\nperf(metrics): Increase output token counting chunk size from 100KB to 200KB",
          "timestamp": "2026-04-06T17:51:25+09:00",
          "tree_id": "eba19dfcce1f1f2817dfd41871a9e6857a2e9589",
          "url": "https://github.com/yamadashy/repomix/commit/c20457164b816ba3a96cc91ca409647cecb40548"
        },
        "date": 1775465651195,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "Repomix Pack (macOS)",
            "value": 1394,
            "range": "±139",
            "unit": "ms",
            "extra": "Median of 30 runs\nQ1: 1331ms, Q3: 1470ms\nAll times: 1264, 1271, 1277, 1286, 1302, 1325, 1328, 1331, 1334, 1360, 1360, 1364, 1379, 1384, 1385, 1394, 1401, 1407, 1419, 1429, 1445, 1446, 1470, 1482, 1512, 1521, 1525, 1553, 1736, 1859ms"
          },
          {
            "name": "Repomix Pack (Linux)",
            "value": 1866,
            "range": "±47",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 1855ms, Q3: 1902ms\nAll times: 1804, 1829, 1830, 1831, 1840, 1855, 1855, 1855, 1861, 1864, 1866, 1868, 1877, 1881, 1888, 1902, 1911, 2081, 2138, 2199ms"
          },
          {
            "name": "Repomix Pack (Windows)",
            "value": 2195,
            "range": "±65",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 2160ms, Q3: 2225ms\nAll times: 2148, 2148, 2154, 2157, 2159, 2160, 2168, 2176, 2191, 2193, 2195, 2211, 2214, 2218, 2224, 2225, 2235, 2243, 2246, 2247ms"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "koukun0120@gmail.com",
            "name": "Kazuki Yamada",
            "username": "yamadashy"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "fb24e6452e8a41d552969ad4e4b4b68b88a12b34",
          "message": "Merge pull request #1416 from yamadashy/perf/reduce-metrics-batch-size\n\nperf(metrics): Reduce token counting batch size for better worker utilization",
          "timestamp": "2026-04-06T18:21:29+09:00",
          "tree_id": "b0ab02122d0f905dda2fd4f5f18319c2ef698f3a",
          "url": "https://github.com/yamadashy/repomix/commit/fb24e6452e8a41d552969ad4e4b4b68b88a12b34"
        },
        "date": 1775467425284,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "Repomix Pack (macOS)",
            "value": 1561,
            "range": "±175",
            "unit": "ms",
            "extra": "Median of 30 runs\nQ1: 1498ms, Q3: 1673ms\nAll times: 1208, 1311, 1337, 1364, 1368, 1414, 1473, 1498, 1499, 1530, 1533, 1536, 1538, 1552, 1558, 1561, 1582, 1588, 1608, 1625, 1626, 1658, 1673, 1687, 1707, 1735, 1762, 1763, 1805, 1915ms"
          },
          {
            "name": "Repomix Pack (Linux)",
            "value": 1781,
            "range": "±11",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 1775ms, Q3: 1786ms\nAll times: 1761, 1773, 1773, 1774, 1774, 1775, 1779, 1780, 1781, 1781, 1781, 1782, 1783, 1783, 1785, 1786, 1788, 1789, 1804, 1812ms"
          },
          {
            "name": "Repomix Pack (Windows)",
            "value": 2944,
            "range": "±41",
            "unit": "ms",
            "extra": "Median of 19 runs\nQ1: 2938ms, Q3: 2979ms\nAll times: 2904, 2923, 2924, 2925, 2938, 2940, 2940, 2941, 2942, 2944, 2955, 2958, 2959, 2978, 2979, 2984, 2987, 2988, 3005ms"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "koukun0120@gmail.com",
            "name": "Kazuki Yamada",
            "username": "yamadashy"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "7b9e3d4ccf86d2842af7b04dd31d5ada777deeac",
          "message": "Merge pull request #1417 from yamadashy/fix/website-gpt-tokenizer-bundle\n\nfix(metrics): Use resolveEncodingAsync for bundler-compatible token counting",
          "timestamp": "2026-04-06T18:40:09+09:00",
          "tree_id": "365dd56208f2973ff1222b04c15614e20759dc5b",
          "url": "https://github.com/yamadashy/repomix/commit/7b9e3d4ccf86d2842af7b04dd31d5ada777deeac"
        },
        "date": 1775468591254,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "Repomix Pack (macOS)",
            "value": 1160,
            "range": "±48",
            "unit": "ms",
            "extra": "Median of 30 runs\nQ1: 1138ms, Q3: 1186ms\nAll times: 1107, 1117, 1121, 1122, 1124, 1126, 1132, 1138, 1144, 1144, 1150, 1152, 1152, 1154, 1158, 1160, 1162, 1168, 1175, 1176, 1182, 1185, 1186, 1204, 1225, 1238, 1248, 1359, 1382, 1394ms"
          },
          {
            "name": "Repomix Pack (Linux)",
            "value": 1943,
            "range": "±44",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 1908ms, Q3: 1952ms\nAll times: 1879, 1881, 1886, 1897, 1898, 1908, 1914, 1917, 1924, 1936, 1943, 1943, 1947, 1949, 1950, 1952, 1955, 1982, 1995, 2007ms"
          },
          {
            "name": "Repomix Pack (Windows)",
            "value": 2495,
            "range": "±60",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 2464ms, Q3: 2524ms\nAll times: 2339, 2436, 2440, 2454, 2461, 2464, 2468, 2479, 2487, 2487, 2495, 2496, 2497, 2502, 2507, 2524, 2561, 2582, 2894, 3269ms"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "koukun0120@gmail.com",
            "name": "Kazuki Yamada",
            "username": "yamadashy"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "3bb57cacd9b46b745b505cb0741cf0488103705a",
          "message": "Merge pull request #1420 from yamadashy/feat/add-progress-callback-to-default-action\n\nfeat(core): Add progressCallback parameter to runDefaultAction",
          "timestamp": "2026-04-06T22:02:23+09:00",
          "tree_id": "270770052b967255c84bcc74e0a38528fab258c4",
          "url": "https://github.com/yamadashy/repomix/commit/3bb57cacd9b46b745b505cb0741cf0488103705a"
        },
        "date": 1775480670104,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "Repomix Pack (macOS)",
            "value": 2271,
            "range": "±428",
            "unit": "ms",
            "extra": "Median of 30 runs\nQ1: 2084ms, Q3: 2512ms\nAll times: 1968, 1998, 2016, 2050, 2051, 2078, 2084, 2084, 2109, 2124, 2145, 2150, 2209, 2240, 2255, 2271, 2281, 2290, 2334, 2394, 2398, 2499, 2512, 2518, 2612, 2620, 2634, 2719, 2929, 2978ms"
          },
          {
            "name": "Repomix Pack (Linux)",
            "value": 1890,
            "range": "±23",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 1880ms, Q3: 1903ms\nAll times: 1839, 1854, 1859, 1866, 1868, 1880, 1881, 1885, 1887, 1888, 1890, 1891, 1892, 1897, 1902, 1903, 1908, 1910, 1941, 1977ms"
          },
          {
            "name": "Repomix Pack (Windows)",
            "value": 2412,
            "range": "±33",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 2402ms, Q3: 2435ms\nAll times: 2370, 2372, 2396, 2399, 2401, 2402, 2406, 2407, 2409, 2410, 2412, 2416, 2418, 2421, 2426, 2435, 2445, 2449, 2463, 2472ms"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "koukun0120@gmail.com",
            "name": "Kazuki Yamada",
            "username": "yamadashy"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "513d62ac9c6aa86d9ec8c426dc1371cc338bb837",
          "message": "Merge pull request #1423 from yamadashy/chore/reviewer-agents-use-sonnet\n\nchore(agents): Set reviewer agents to use Sonnet model",
          "timestamp": "2026-04-06T22:07:58+09:00",
          "tree_id": "530356ba883de9e98f12d1a658f80abcf32212b5",
          "url": "https://github.com/yamadashy/repomix/commit/513d62ac9c6aa86d9ec8c426dc1371cc338bb837"
        },
        "date": 1775481005415,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "Repomix Pack (macOS)",
            "value": 1127,
            "range": "±42",
            "unit": "ms",
            "extra": "Median of 30 runs\nQ1: 1110ms, Q3: 1152ms\nAll times: 1092, 1095, 1097, 1098, 1101, 1101, 1109, 1110, 1114, 1116, 1119, 1123, 1126, 1126, 1126, 1127, 1129, 1134, 1136, 1140, 1140, 1142, 1152, 1171, 1171, 1182, 1182, 1186, 1371, 1405ms"
          },
          {
            "name": "Repomix Pack (Linux)",
            "value": 1815,
            "range": "±28",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 1800ms, Q3: 1828ms\nAll times: 1773, 1781, 1785, 1786, 1795, 1800, 1807, 1810, 1811, 1814, 1815, 1817, 1823, 1824, 1826, 1828, 1837, 1850, 1852, 1894ms"
          },
          {
            "name": "Repomix Pack (Windows)",
            "value": 2494,
            "range": "±184",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 2420ms, Q3: 2604ms\nAll times: 2397, 2404, 2409, 2412, 2417, 2420, 2432, 2434, 2439, 2439, 2494, 2545, 2549, 2563, 2590, 2604, 2633, 2685, 2979, 3115ms"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "koukun0120@gmail.com",
            "name": "Kazuki Yamada",
            "username": "yamadashy"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "6a645d86637bab9cb670a7a297944039384000f5",
          "message": "Merge pull request #1425 from yamadashy/chore/improve-claude-md\n\nchore(agents): Improve CLAUDE.md clarity and conciseness",
          "timestamp": "2026-04-06T23:24:46+09:00",
          "tree_id": "bc3d4c5050625f199762755f04bc43ac27f3f858",
          "url": "https://github.com/yamadashy/repomix/commit/6a645d86637bab9cb670a7a297944039384000f5"
        },
        "date": 1775485599392,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "Repomix Pack (macOS)",
            "value": 1459,
            "range": "±237",
            "unit": "ms",
            "extra": "Median of 30 runs\nQ1: 1285ms, Q3: 1522ms\nAll times: 1208, 1214, 1216, 1219, 1228, 1248, 1269, 1285, 1334, 1336, 1348, 1397, 1415, 1429, 1451, 1459, 1470, 1488, 1497, 1516, 1520, 1521, 1522, 1528, 1554, 1611, 1755, 1792, 1809, 1826ms"
          },
          {
            "name": "Repomix Pack (Linux)",
            "value": 1876,
            "range": "±17",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 1866ms, Q3: 1883ms\nAll times: 1852, 1854, 1858, 1861, 1865, 1866, 1868, 1868, 1872, 1873, 1876, 1879, 1880, 1881, 1882, 1883, 1886, 1906, 1916, 1927ms"
          },
          {
            "name": "Repomix Pack (Windows)",
            "value": 2332,
            "range": "±23",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 2319ms, Q3: 2342ms\nAll times: 2290, 2296, 2313, 2318, 2318, 2319, 2319, 2322, 2323, 2326, 2332, 2335, 2336, 2338, 2338, 2342, 2344, 2356, 2362, 2375ms"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "koukun0120@gmail.com",
            "name": "Kazuki Yamada",
            "username": "yamadashy"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "eafa70a7ca875f6737a86349397d3233c2d9fa13",
          "message": "Merge pull request #1430 from yamadashy/dependabot/npm_and_yarn/npm_and_yarn-8578f1e909\n\nchore(deps): Bump the npm_and_yarn group across 3 directories with 3 updates",
          "timestamp": "2026-04-08T22:37:37+09:00",
          "tree_id": "3d87db94a20a0f2feff45bacc1f036810046d91c",
          "url": "https://github.com/yamadashy/repomix/commit/eafa70a7ca875f6737a86349397d3233c2d9fa13"
        },
        "date": 1775655608311,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "Repomix Pack (macOS)",
            "value": 1729,
            "range": "±195",
            "unit": "ms",
            "extra": "Median of 30 runs\nQ1: 1657ms, Q3: 1852ms\nAll times: 1520, 1556, 1581, 1595, 1612, 1641, 1647, 1657, 1659, 1662, 1681, 1684, 1718, 1724, 1727, 1729, 1755, 1763, 1768, 1772, 1790, 1811, 1852, 1854, 1855, 1879, 1936, 1970, 2015, 2157ms"
          },
          {
            "name": "Repomix Pack (Linux)",
            "value": 1840,
            "range": "±43",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 1825ms, Q3: 1868ms\nAll times: 1736, 1814, 1817, 1818, 1822, 1825, 1827, 1829, 1835, 1836, 1840, 1847, 1848, 1858, 1867, 1868, 1898, 1905, 1913, 1949ms"
          },
          {
            "name": "Repomix Pack (Windows)",
            "value": 2410,
            "range": "±88",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 2379ms, Q3: 2467ms\nAll times: 2306, 2360, 2361, 2368, 2378, 2379, 2387, 2390, 2405, 2409, 2410, 2415, 2424, 2427, 2431, 2467, 2478, 2487, 2615, 2748ms"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "koukun0120@gmail.com",
            "name": "Kazuki Yamada",
            "username": "yamadashy"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "81bf4ffd46c170db72c076320e713cd150b47de6",
          "message": "Merge pull request #1442 from yamadashy/renovate/homebrew-actions-digest\n\nchore(deps): update homebrew/actions digest to 59e6b20",
          "timestamp": "2026-04-11T11:52:36+09:00",
          "tree_id": "3a8d545e94ee59c944c2073ebc1998140298724b",
          "url": "https://github.com/yamadashy/repomix/commit/81bf4ffd46c170db72c076320e713cd150b47de6"
        },
        "date": 1775876147343,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "Repomix Pack (macOS)",
            "value": 1822,
            "range": "±259",
            "unit": "ms",
            "extra": "Median of 30 runs\nQ1: 1685ms, Q3: 1944ms\nAll times: 1559, 1626, 1631, 1637, 1662, 1679, 1682, 1685, 1711, 1735, 1746, 1765, 1781, 1802, 1813, 1822, 1829, 1887, 1892, 1900, 1911, 1939, 1944, 1974, 1978, 2015, 2070, 2154, 2261, 2680ms"
          },
          {
            "name": "Repomix Pack (Linux)",
            "value": 1892,
            "range": "±30",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 1882ms, Q3: 1912ms\nAll times: 1870, 1876, 1880, 1881, 1882, 1882, 1882, 1885, 1886, 1890, 1892, 1893, 1898, 1899, 1901, 1912, 1913, 1918, 1918, 1924ms"
          },
          {
            "name": "Repomix Pack (Windows)",
            "value": 2330,
            "range": "±56",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 2309ms, Q3: 2365ms\nAll times: 2240, 2270, 2297, 2302, 2304, 2309, 2318, 2319, 2326, 2329, 2330, 2346, 2349, 2350, 2351, 2365, 2366, 2369, 2369, 2376ms"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "koukun0120@gmail.com",
            "name": "Kazuki Yamada",
            "username": "yamadashy"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "ab6ee468241d92c4595ecf5c99af669bb71ad33a",
          "message": "Merge pull request #1444 from yamadashy/renovate/browser-non-major-dependencies\n\nchore(deps): update browser non-major dependencies",
          "timestamp": "2026-04-11T11:55:38+09:00",
          "tree_id": "cab527232ac0bcb2ccf93d2eb8ed934beb51c8ca",
          "url": "https://github.com/yamadashy/repomix/commit/ab6ee468241d92c4595ecf5c99af669bb71ad33a"
        },
        "date": 1775876310261,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "Repomix Pack (macOS)",
            "value": 1498,
            "range": "±448",
            "unit": "ms",
            "extra": "Median of 30 runs\nQ1: 1362ms, Q3: 1810ms\nAll times: 1257, 1263, 1307, 1317, 1334, 1340, 1342, 1362, 1376, 1422, 1433, 1435, 1483, 1491, 1494, 1498, 1522, 1565, 1635, 1720, 1742, 1746, 1810, 1818, 1863, 1872, 2027, 2081, 2103, 2612ms"
          },
          {
            "name": "Repomix Pack (Linux)",
            "value": 1750,
            "range": "±29",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 1741ms, Q3: 1770ms\nAll times: 1709, 1722, 1732, 1734, 1738, 1741, 1743, 1743, 1743, 1745, 1750, 1751, 1755, 1761, 1764, 1770, 1773, 1773, 1780, 1792ms"
          },
          {
            "name": "Repomix Pack (Windows)",
            "value": 2513,
            "range": "±106",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 2476ms, Q3: 2582ms\nAll times: 2448, 2452, 2453, 2467, 2475, 2476, 2478, 2487, 2501, 2502, 2513, 2527, 2545, 2558, 2564, 2582, 2582, 2616, 2691, 3119ms"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "koukun0120@gmail.com",
            "name": "Kazuki Yamada",
            "username": "yamadashy"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "a6f8885119066eb337cd88e2c5d0a070ad8df274",
          "message": "Merge pull request #1445 from yamadashy/renovate/scripts-non-major-dependencies\n\nchore(deps): update dependency @types/node to ^24.12.2",
          "timestamp": "2026-04-11T11:55:49+09:00",
          "tree_id": "142ab5ec8c46d7f94b1001689d36d1a6f85327ba",
          "url": "https://github.com/yamadashy/repomix/commit/a6f8885119066eb337cd88e2c5d0a070ad8df274"
        },
        "date": 1775876454995,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "Repomix Pack (macOS)",
            "value": 1370,
            "range": "±177",
            "unit": "ms",
            "extra": "Median of 30 runs\nQ1: 1300ms, Q3: 1477ms\nAll times: 1183, 1186, 1217, 1228, 1268, 1270, 1295, 1300, 1305, 1318, 1319, 1335, 1349, 1351, 1357, 1370, 1371, 1372, 1432, 1434, 1435, 1448, 1477, 1511, 1516, 1547, 1581, 1699, 1708, 1774ms"
          },
          {
            "name": "Repomix Pack (Linux)",
            "value": 1990,
            "range": "±36",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 1970ms, Q3: 2006ms\nAll times: 1916, 1941, 1959, 1963, 1965, 1970, 1972, 1976, 1977, 1984, 1990, 1991, 1993, 1993, 2005, 2006, 2009, 2009, 2012, 2019ms"
          },
          {
            "name": "Repomix Pack (Windows)",
            "value": 2392,
            "range": "±47",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 2373ms, Q3: 2420ms\nAll times: 2362, 2365, 2366, 2368, 2370, 2373, 2373, 2378, 2384, 2392, 2392, 2393, 2396, 2404, 2414, 2420, 2427, 2444, 2461, 2471ms"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "koukun0120@gmail.com",
            "name": "Kazuki Yamada",
            "username": "yamadashy"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "afbab35a6d9fee3ef9f99dc871d498d3d024716f",
          "message": "Merge pull request #1436 from yamadashy/perf/lazy-load-heavy-modules\n\nperf(core): Lazy-load handlebars, fast-xml-builder, and @clack/prompts",
          "timestamp": "2026-04-11T12:59:11+09:00",
          "tree_id": "e029b0add1a0b86d923d238fcf85c197932b73d7",
          "url": "https://github.com/yamadashy/repomix/commit/afbab35a6d9fee3ef9f99dc871d498d3d024716f"
        },
        "date": 1775880107865,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "Repomix Pack (macOS)",
            "value": 1211,
            "range": "±130",
            "unit": "ms",
            "extra": "Median of 30 runs\nQ1: 1177ms, Q3: 1307ms\nAll times: 1144, 1154, 1157, 1163, 1166, 1169, 1169, 1177, 1179, 1184, 1189, 1189, 1191, 1201, 1203, 1211, 1218, 1250, 1262, 1265, 1267, 1277, 1307, 1307, 1308, 1336, 1337, 1350, 1397, 1675ms"
          },
          {
            "name": "Repomix Pack (Linux)",
            "value": 1822,
            "range": "±28",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 1803ms, Q3: 1831ms\nAll times: 1787, 1790, 1792, 1799, 1803, 1803, 1807, 1810, 1812, 1821, 1822, 1823, 1824, 1826, 1829, 1831, 1834, 1867, 1978, 2148ms"
          },
          {
            "name": "Repomix Pack (Windows)",
            "value": 2343,
            "range": "±28",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 2333ms, Q3: 2361ms\nAll times: 2304, 2314, 2317, 2325, 2327, 2333, 2337, 2338, 2339, 2342, 2343, 2346, 2349, 2351, 2351, 2361, 2375, 2379, 2403, 2407ms"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "koukun0120@gmail.com",
            "name": "Kazuki Yamada",
            "username": "yamadashy"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "2fba4e91c95e13a5881125ce4f01422f00484de0",
          "message": "Merge pull request #1451 from yamadashy/renovate/benchmark-action-github-action-benchmark-1.x\n\nchore(deps): update benchmark-action/github-action-benchmark action to v1.22.0",
          "timestamp": "2026-04-11T18:05:48+09:00",
          "tree_id": "5a990bbec811e6dcd31377375050c4bf49d15ff5",
          "url": "https://github.com/yamadashy/repomix/commit/2fba4e91c95e13a5881125ce4f01422f00484de0"
        },
        "date": 1775898474588,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "Repomix Pack (macOS)",
            "value": 1182,
            "range": "±101",
            "unit": "ms",
            "extra": "Median of 30 runs\nQ1: 1160ms, Q3: 1261ms\nAll times: 1125, 1133, 1145, 1147, 1154, 1156, 1157, 1160, 1168, 1170, 1173, 1179, 1179, 1181, 1181, 1182, 1186, 1194, 1199, 1214, 1221, 1226, 1261, 1281, 1286, 1292, 1360, 1388, 1415, 1515ms"
          },
          {
            "name": "Repomix Pack (Linux)",
            "value": 1790,
            "range": "±50",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 1776ms, Q3: 1826ms\nAll times: 1749, 1750, 1756, 1760, 1774, 1776, 1779, 1780, 1785, 1787, 1790, 1794, 1795, 1798, 1824, 1826, 1831, 1840, 1847, 1860ms"
          },
          {
            "name": "Repomix Pack (Windows)",
            "value": 2396,
            "range": "±55",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 2374ms, Q3: 2429ms\nAll times: 2306, 2309, 2312, 2367, 2373, 2374, 2383, 2383, 2384, 2393, 2396, 2396, 2409, 2410, 2414, 2429, 2438, 2448, 2470, 2479ms"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "koukun0120@gmail.com",
            "name": "Kazuki Yamada",
            "username": "yamadashy"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "9ebeb117a98073b09de84c83e0fc2cfe8a9d7cfb",
          "message": "Merge pull request #1446 from yamadashy/renovate/rhysd-actionlint-1.x\n\nchore(deps): update rhysd/actionlint action to v1.7.12",
          "timestamp": "2026-04-11T18:06:50+09:00",
          "tree_id": "294fb3453c4168a2766e84d4bca7cfa831e86723",
          "url": "https://github.com/yamadashy/repomix/commit/9ebeb117a98073b09de84c83e0fc2cfe8a9d7cfb"
        },
        "date": 1775898764655,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "Repomix Pack (macOS)",
            "value": 1140,
            "range": "±75",
            "unit": "ms",
            "extra": "Median of 30 runs\nQ1: 1111ms, Q3: 1186ms\nAll times: 1089, 1092, 1098, 1102, 1103, 1109, 1110, 1111, 1113, 1114, 1119, 1119, 1122, 1124, 1139, 1140, 1152, 1154, 1157, 1160, 1163, 1176, 1186, 1191, 1199, 1205, 1219, 1283, 1355, 1412ms"
          },
          {
            "name": "Repomix Pack (Linux)",
            "value": 1897,
            "range": "±30",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 1877ms, Q3: 1907ms\nAll times: 1849, 1852, 1860, 1869, 1871, 1877, 1878, 1886, 1889, 1897, 1897, 1898, 1901, 1902, 1904, 1907, 1922, 1931, 1934, 1947ms"
          },
          {
            "name": "Repomix Pack (Windows)",
            "value": 2406,
            "range": "±309",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 2364ms, Q3: 2673ms\nAll times: 2339, 2345, 2352, 2354, 2356, 2364, 2365, 2368, 2382, 2405, 2406, 2421, 2447, 2552, 2634, 2673, 2819, 2956, 2966, 3020ms"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "koukun0120@gmail.com",
            "name": "Kazuki Yamada",
            "username": "yamadashy"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "247646d5c46fed0ecbef828bf500ccc4709be14d",
          "message": "Merge pull request #1449 from yamadashy/ci/perf-benchmark-auto-perf-tuning\n\nci(perf): Track perf/auto-perf-tuning benchmarks on separate gh-pages page",
          "timestamp": "2026-04-11T18:22:28+09:00",
          "tree_id": "9d25ed4156b9ca7fd9fffee7cbef893f10b87c86",
          "url": "https://github.com/yamadashy/repomix/commit/247646d5c46fed0ecbef828bf500ccc4709be14d"
        },
        "date": 1775899495724,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "Repomix Pack (macOS)",
            "value": 1329,
            "range": "±127",
            "unit": "ms",
            "extra": "Median of 30 runs\nQ1: 1264ms, Q3: 1391ms\nAll times: 1192, 1195, 1224, 1226, 1234, 1239, 1257, 1264, 1281, 1290, 1302, 1305, 1307, 1312, 1317, 1329, 1338, 1364, 1369, 1371, 1378, 1383, 1391, 1395, 1396, 1425, 1460, 1483, 1815, 1999ms"
          },
          {
            "name": "Repomix Pack (Linux)",
            "value": 1909,
            "range": "±42",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 1884ms, Q3: 1926ms\nAll times: 1853, 1862, 1874, 1874, 1879, 1884, 1889, 1898, 1902, 1903, 1909, 1914, 1915, 1926, 1926, 1926, 1934, 1941, 2304, 2363ms"
          },
          {
            "name": "Repomix Pack (Windows)",
            "value": 2349,
            "range": "±46",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 2337ms, Q3: 2383ms\nAll times: 2289, 2306, 2321, 2322, 2333, 2337, 2337, 2340, 2340, 2345, 2349, 2354, 2363, 2367, 2367, 2383, 2398, 2398, 2407, 2436ms"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "koukun0120@gmail.com",
            "name": "Kazuki Yamada",
            "username": "yamadashy"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "97ec025f5d71944d8830b12a8a100b2ca6d7eaab",
          "message": "Merge pull request #1447 from yamadashy/renovate/root-non-major-dependencies\n\nfix(deps): update root non-major dependencies",
          "timestamp": "2026-04-11T18:42:37+09:00",
          "tree_id": "8c5eab3248ef6d2595258b3ca8ee318c045a0060",
          "url": "https://github.com/yamadashy/repomix/commit/97ec025f5d71944d8830b12a8a100b2ca6d7eaab"
        },
        "date": 1775900676322,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "Repomix Pack (macOS)",
            "value": 1505,
            "range": "±252",
            "unit": "ms",
            "extra": "Median of 30 runs\nQ1: 1442ms, Q3: 1694ms\nAll times: 1357, 1402, 1414, 1415, 1416, 1429, 1438, 1442, 1451, 1453, 1457, 1459, 1484, 1493, 1501, 1505, 1506, 1513, 1558, 1570, 1572, 1583, 1694, 1705, 1729, 1737, 1786, 1920, 1980, 2383ms"
          },
          {
            "name": "Repomix Pack (Linux)",
            "value": 1816,
            "range": "±46",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 1794ms, Q3: 1840ms\nAll times: 1761, 1783, 1784, 1787, 1792, 1794, 1800, 1801, 1802, 1810, 1816, 1816, 1825, 1832, 1840, 1840, 1849, 1856, 1870, 2140ms"
          },
          {
            "name": "Repomix Pack (Windows)",
            "value": 2309,
            "range": "±49",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 2301ms, Q3: 2350ms\nAll times: 2236, 2260, 2268, 2297, 2300, 2301, 2302, 2303, 2303, 2308, 2309, 2310, 2310, 2327, 2334, 2350, 2356, 2359, 2364, 2374ms"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "koukun0120@gmail.com",
            "name": "Kazuki Yamada",
            "username": "yamadashy"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "5a011342d442d87c1ae6f39c5a5ed982a1fb7df5",
          "message": "Merge pull request #1453 from yamadashy/perf/security-disable-secretlint-profiler\n\nperf(security): Disable @secretlint/profiler in security worker (-6.5%)",
          "timestamp": "2026-04-11T19:12:25+09:00",
          "tree_id": "7270b996cbed130cb3eaf174eab434adaadcce06",
          "url": "https://github.com/yamadashy/repomix/commit/5a011342d442d87c1ae6f39c5a5ed982a1fb7df5"
        },
        "date": 1775902540753,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "Repomix Pack (macOS)",
            "value": 1909,
            "range": "±174",
            "unit": "ms",
            "extra": "Median of 30 runs\nQ1: 1831ms, Q3: 2005ms\nAll times: 1698, 1751, 1780, 1782, 1805, 1822, 1827, 1831, 1833, 1835, 1839, 1844, 1853, 1873, 1909, 1909, 1913, 1913, 1914, 1938, 1971, 1992, 2005, 2017, 2067, 2078, 2140, 2209, 2524, 2757ms"
          },
          {
            "name": "Repomix Pack (Linux)",
            "value": 1909,
            "range": "±62",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 1871ms, Q3: 1933ms\nAll times: 1836, 1844, 1858, 1860, 1860, 1871, 1876, 1880, 1885, 1905, 1909, 1912, 1918, 1922, 1931, 1933, 1944, 2102, 2126, 2236ms"
          },
          {
            "name": "Repomix Pack (Windows)",
            "value": 2352,
            "range": "±94",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 2324ms, Q3: 2418ms\nAll times: 2282, 2314, 2314, 2316, 2319, 2324, 2330, 2333, 2340, 2351, 2352, 2356, 2359, 2384, 2401, 2418, 2431, 2437, 2441, 2443ms"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "koukun0120@gmail.com",
            "name": "Kazuki Yamada",
            "username": "yamadashy"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "1d02c636fb85c904c6e6b0a169838419b15187cc",
          "message": "Merge pull request #1454 from yamadashy/ci/add-codecov-test-analytics\n\nci: Enable Codecov Test Analytics and update badge token",
          "timestamp": "2026-04-11T19:42:02+09:00",
          "tree_id": "2ce83a9a9f474ecedc8b3ee1f0e1645b92183070",
          "url": "https://github.com/yamadashy/repomix/commit/1d02c636fb85c904c6e6b0a169838419b15187cc"
        },
        "date": 1775904248676,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "Repomix Pack (macOS)",
            "value": 1582,
            "range": "±400",
            "unit": "ms",
            "extra": "Median of 30 runs\nQ1: 1339ms, Q3: 1739ms\nAll times: 1159, 1245, 1270, 1274, 1298, 1331, 1338, 1339, 1372, 1530, 1537, 1538, 1549, 1556, 1562, 1582, 1593, 1593, 1594, 1616, 1658, 1721, 1739, 1746, 1764, 1765, 1777, 1782, 1805, 1885ms"
          },
          {
            "name": "Repomix Pack (Linux)",
            "value": 1837,
            "range": "±23",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 1820ms, Q3: 1843ms\nAll times: 1791, 1795, 1797, 1802, 1803, 1820, 1824, 1827, 1829, 1830, 1837, 1838, 1842, 1842, 1843, 1843, 1852, 1853, 1854, 1855ms"
          },
          {
            "name": "Repomix Pack (Windows)",
            "value": 2187,
            "range": "±53",
            "unit": "ms",
            "extra": "Median of 19 runs\nQ1: 2159ms, Q3: 2212ms\nAll times: 2125, 2145, 2149, 2153, 2159, 2164, 2170, 2182, 2185, 2187, 2192, 2199, 2201, 2211, 2212, 2212, 2223, 2225, 2266ms"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "koukun0120@gmail.com",
            "name": "Kazuki Yamada",
            "username": "yamadashy"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "9b8a46fa135972fcf81eee7784e121fea21fa909",
          "message": "Merge pull request #1456 from yamadashy/perf/security-neutralize-profiler-via-perf-hooks\n\nperf(security): Patch perf_hooks.performance.mark to neutralize duplicate @secretlint/profiler singletons",
          "timestamp": "2026-04-12T14:32:33+09:00",
          "tree_id": "60517fe20d1566b026620d79c20c15600ec69698",
          "url": "https://github.com/yamadashy/repomix/commit/9b8a46fa135972fcf81eee7784e121fea21fa909"
        },
        "date": 1775972102759,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "Repomix Pack (macOS)",
            "value": 1161,
            "range": "±89",
            "unit": "ms",
            "extra": "Median of 30 runs\nQ1: 1142ms, Q3: 1231ms\nAll times: 1116, 1117, 1120, 1129, 1139, 1141, 1142, 1142, 1149, 1150, 1151, 1153, 1159, 1159, 1159, 1161, 1164, 1179, 1198, 1204, 1206, 1219, 1231, 1266, 1267, 1290, 1310, 1427, 1429, 2028ms"
          },
          {
            "name": "Repomix Pack (Linux)",
            "value": 1836,
            "range": "±29",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 1820ms, Q3: 1849ms\nAll times: 1767, 1776, 1781, 1790, 1813, 1820, 1824, 1824, 1825, 1830, 1836, 1837, 1843, 1844, 1846, 1849, 1872, 1875, 1889, 1896ms"
          },
          {
            "name": "Repomix Pack (Windows)",
            "value": 2198,
            "range": "±65",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 2188ms, Q3: 2253ms\nAll times: 2170, 2181, 2184, 2184, 2188, 2188, 2190, 2190, 2191, 2197, 2198, 2206, 2222, 2227, 2243, 2253, 2260, 2271, 2362, 2477ms"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "koukun0120@gmail.com",
            "name": "Kazuki Yamada",
            "username": "yamadashy"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "4c356f73251746c2cc3edcc68dbe19204aa1e950",
          "message": "Merge pull request #1457 from yamadashy/perf/fast-output-tokenization\n\nperf(core): Skip redundant full-output tokenization via wrapper-extraction fast path (-13.2%)",
          "timestamp": "2026-04-13T00:20:10+09:00",
          "tree_id": "905174e4806045dbff1efb20decd1259331b2189",
          "url": "https://github.com/yamadashy/repomix/commit/4c356f73251746c2cc3edcc68dbe19204aa1e950"
        },
        "date": 1776007358656,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "Repomix Pack (macOS)",
            "value": 1520,
            "range": "±308",
            "unit": "ms",
            "extra": "Median of 30 runs\nQ1: 1353ms, Q3: 1661ms\nAll times: 986, 1003, 1130, 1276, 1281, 1289, 1335, 1353, 1383, 1402, 1431, 1432, 1437, 1484, 1513, 1520, 1563, 1608, 1615, 1627, 1634, 1642, 1661, 1673, 1674, 1684, 1770, 2023, 2048, 2224ms"
          },
          {
            "name": "Repomix Pack (Linux)",
            "value": 1490,
            "range": "±25",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 1473ms, Q3: 1498ms\nAll times: 1451, 1453, 1454, 1469, 1471, 1473, 1473, 1474, 1484, 1485, 1490, 1491, 1491, 1492, 1494, 1498, 1501, 1504, 1504, 1505ms"
          },
          {
            "name": "Repomix Pack (Windows)",
            "value": 2355,
            "range": "±463",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 2192ms, Q3: 2655ms\nAll times: 2154, 2156, 2161, 2164, 2175, 2192, 2215, 2224, 2268, 2342, 2355, 2578, 2595, 2630, 2641, 2655, 2657, 2688, 2726, 2818ms"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "koukun0120@gmail.com",
            "name": "Kazuki Yamada",
            "username": "yamadashy"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "1c01d6951c6494ef226637bb83d5c70cd7e0716f",
          "message": "Merge pull request #1467 from yamadashy/perf/prefetch-sort-data\n\nperf(core): Prefetch git sort data to overlap with file search and collection",
          "timestamp": "2026-04-15T00:41:41+09:00",
          "tree_id": "cba49da97f353c479f12fcb5d8418cbefe43c759",
          "url": "https://github.com/yamadashy/repomix/commit/1c01d6951c6494ef226637bb83d5c70cd7e0716f"
        },
        "date": 1776181436658,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "Repomix Pack (macOS)",
            "value": 996,
            "range": "±124",
            "unit": "ms",
            "extra": "Median of 30 runs\nQ1: 978ms, Q3: 1102ms\nAll times: 928, 937, 946, 955, 956, 958, 959, 978, 979, 980, 985, 988, 991, 992, 996, 996, 1008, 1032, 1036, 1041, 1048, 1071, 1102, 1114, 1125, 1184, 1189, 1206, 1234, 1250ms"
          },
          {
            "name": "Repomix Pack (Linux)",
            "value": 1637,
            "range": "±35",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 1623ms, Q3: 1658ms\nAll times: 1604, 1608, 1613, 1620, 1621, 1623, 1625, 1627, 1629, 1635, 1637, 1640, 1646, 1652, 1656, 1658, 1674, 1675, 1686, 1714ms"
          },
          {
            "name": "Repomix Pack (Windows)",
            "value": 1886,
            "range": "±33",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 1863ms, Q3: 1896ms\nAll times: 1859, 1860, 1861, 1861, 1862, 1863, 1865, 1872, 1879, 1883, 1886, 1887, 1889, 1890, 1894, 1896, 1896, 1897, 1899, 1928ms"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "koukun0120@gmail.com",
            "name": "Kazuki Yamada",
            "username": "yamadashy"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "c55528df3718b5adb0952da0a72efcb7772cc482",
          "message": "Merge pull request #1469 from yamadashy/perf/reduce-module-overhead\n\nperf(core): Remove redundant minimatch and parallelize wrapper tokenization",
          "timestamp": "2026-04-15T22:24:43+09:00",
          "tree_id": "435703feb2ba6845db791f74a54749dcaf047bb4",
          "url": "https://github.com/yamadashy/repomix/commit/c55528df3718b5adb0952da0a72efcb7772cc482"
        },
        "date": 1776259633845,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "Repomix Pack (macOS)",
            "value": 1677,
            "range": "±293",
            "unit": "ms",
            "extra": "Median of 30 runs\nQ1: 1512ms, Q3: 1805ms\nAll times: 1408, 1454, 1457, 1482, 1484, 1487, 1508, 1512, 1516, 1559, 1585, 1587, 1609, 1616, 1659, 1677, 1679, 1681, 1698, 1735, 1757, 1765, 1805, 1820, 1841, 1846, 1849, 1886, 1893, 1933ms"
          },
          {
            "name": "Repomix Pack (Linux)",
            "value": 1512,
            "range": "±34",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 1505ms, Q3: 1539ms\nAll times: 1458, 1477, 1495, 1497, 1503, 1505, 1506, 1506, 1507, 1509, 1512, 1519, 1528, 1528, 1530, 1539, 1545, 1546, 1560, 1570ms"
          },
          {
            "name": "Repomix Pack (Windows)",
            "value": 1987,
            "range": "±153",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 1982ms, Q3: 2135ms\nAll times: 1954, 1957, 1970, 1970, 1975, 1982, 1982, 1982, 1984, 1986, 1987, 1988, 1989, 1999, 2001, 2135, 2193, 2357, 2463, 3285ms"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "koukun0120@gmail.com",
            "name": "Kazuki Yamada",
            "username": "yamadashy"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "6c12e9ff2262598190372b2d18b45b3ad33954c6",
          "message": "Merge pull request #1473 from yamadashy/renovate/anthropics-claude-code-action-1.x\n\nchore(deps): update anthropics/claude-code-action action to v1.0.93",
          "timestamp": "2026-04-18T11:58:28+09:00",
          "tree_id": "68322bca770ff8960bf300d71b5f311371962681",
          "url": "https://github.com/yamadashy/repomix/commit/6c12e9ff2262598190372b2d18b45b3ad33954c6"
        },
        "date": 1776481691800,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "Repomix Pack (macOS)",
            "value": 1397,
            "range": "±254",
            "unit": "ms",
            "extra": "Median of 30 runs\nQ1: 1287ms, Q3: 1541ms\nAll times: 1226, 1230, 1269, 1270, 1273, 1274, 1286, 1287, 1296, 1317, 1343, 1358, 1364, 1372, 1378, 1397, 1413, 1414, 1415, 1485, 1512, 1514, 1541, 1545, 1548, 1586, 1666, 1717, 1763, 1824ms"
          },
          {
            "name": "Repomix Pack (Linux)",
            "value": 1459,
            "range": "±34",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 1445ms, Q3: 1479ms\nAll times: 1419, 1423, 1439, 1442, 1445, 1445, 1448, 1448, 1452, 1456, 1459, 1467, 1469, 1471, 1476, 1479, 1488, 1532, 1549, 1736ms"
          },
          {
            "name": "Repomix Pack (Windows)",
            "value": 1915,
            "range": "±28",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 1900ms, Q3: 1928ms\nAll times: 1890, 1893, 1895, 1897, 1899, 1900, 1905, 1907, 1908, 1914, 1915, 1916, 1916, 1920, 1924, 1928, 1928, 1930, 1932, 1957ms"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "koukun0120@gmail.com",
            "name": "Kazuki Yamada",
            "username": "yamadashy"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "4672679df992fca040ed189dfa9ba15731b2a519",
          "message": "Merge pull request #1479 from yamadashy/renovate/browser-non-major-dependencies\n\nchore(deps): update browser non-major dependencies",
          "timestamp": "2026-04-18T12:12:34+09:00",
          "tree_id": "128a240f37733002582cc88a8fe985fa1690988a",
          "url": "https://github.com/yamadashy/repomix/commit/4672679df992fca040ed189dfa9ba15731b2a519"
        },
        "date": 1776482178045,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "Repomix Pack (macOS)",
            "value": 947,
            "range": "±70",
            "unit": "ms",
            "extra": "Median of 30 runs\nQ1: 917ms, Q3: 987ms\nAll times: 877, 883, 894, 907, 912, 915, 917, 917, 919, 924, 929, 936, 941, 944, 944, 947, 948, 959, 967, 971, 972, 985, 987, 994, 1016, 1030, 1035, 1040, 1048, 1052ms"
          },
          {
            "name": "Repomix Pack (Linux)",
            "value": 1542,
            "range": "±57",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 1527ms, Q3: 1584ms\nAll times: 1501, 1508, 1509, 1524, 1526, 1527, 1530, 1530, 1531, 1535, 1542, 1549, 1552, 1554, 1556, 1584, 1594, 1614, 1775, 1846ms"
          },
          {
            "name": "Repomix Pack (Windows)",
            "value": 1991,
            "range": "±49",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 1969ms, Q3: 2018ms\nAll times: 1940, 1942, 1951, 1951, 1968, 1969, 1971, 1980, 1982, 1990, 1991, 1997, 2006, 2010, 2013, 2018, 2019, 2044, 2068, 2072ms"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "koukun0120@gmail.com",
            "name": "Kazuki Yamada",
            "username": "yamadashy"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "76112c365b620e0aee63aaaba0ba266b492903e5",
          "message": "Merge pull request #1481 from yamadashy/renovate/root-non-major-dependencies\n\nfix(deps): update root non-major dependencies",
          "timestamp": "2026-04-18T12:14:44+09:00",
          "tree_id": "ad09bd3320ede511890c20e6ed6e0f62316e9880",
          "url": "https://github.com/yamadashy/repomix/commit/76112c365b620e0aee63aaaba0ba266b492903e5"
        },
        "date": 1776482297721,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "Repomix Pack (macOS)",
            "value": 1327,
            "range": "±213",
            "unit": "ms",
            "extra": "Median of 30 runs\nQ1: 1168ms, Q3: 1381ms\nAll times: 917, 922, 932, 943, 984, 1011, 1026, 1168, 1194, 1251, 1254, 1260, 1276, 1300, 1311, 1327, 1330, 1350, 1354, 1358, 1369, 1381, 1381, 1394, 1398, 1427, 1484, 1590, 1605, 2122ms"
          },
          {
            "name": "Repomix Pack (Linux)",
            "value": 1498,
            "range": "±28",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 1481ms, Q3: 1509ms\nAll times: 1460, 1474, 1476, 1478, 1480, 1481, 1483, 1493, 1495, 1497, 1498, 1498, 1505, 1505, 1507, 1509, 1514, 1516, 1525, 1592ms"
          },
          {
            "name": "Repomix Pack (Windows)",
            "value": 1792,
            "range": "±37",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 1777ms, Q3: 1814ms\nAll times: 1760, 1766, 1766, 1768, 1771, 1777, 1777, 1780, 1781, 1791, 1792, 1794, 1798, 1812, 1812, 1814, 1814, 1816, 1823, 1870ms"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "koukun0120@gmail.com",
            "name": "Kazuki Yamada",
            "username": "yamadashy"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "39812feecc09da9368f6c45a1424ef96321e25dc",
          "message": "Merge pull request #1486 from yamadashy/renovate/docker-login-action-4.x\n\nchore(deps): update docker/login-action action to v4.1.0",
          "timestamp": "2026-04-18T13:05:01+09:00",
          "tree_id": "2fcb3ca4b8b6b8727f12a242539d746f500c6cf7",
          "url": "https://github.com/yamadashy/repomix/commit/39812feecc09da9368f6c45a1424ef96321e25dc"
        },
        "date": 1776485357826,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "Repomix Pack (macOS)",
            "value": 1252,
            "range": "±128",
            "unit": "ms",
            "extra": "Median of 30 runs\nQ1: 1150ms, Q3: 1278ms\nAll times: 1083, 1106, 1116, 1117, 1121, 1130, 1139, 1150, 1179, 1185, 1188, 1193, 1214, 1238, 1242, 1252, 1252, 1262, 1264, 1265, 1271, 1273, 1278, 1279, 1281, 1287, 1291, 1324, 1335, 1863ms"
          },
          {
            "name": "Repomix Pack (Linux)",
            "value": 1533,
            "range": "±38",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 1506ms, Q3: 1544ms\nAll times: 1491, 1495, 1495, 1504, 1504, 1506, 1519, 1520, 1528, 1531, 1533, 1535, 1535, 1536, 1543, 1544, 1547, 1548, 1550, 1652ms"
          },
          {
            "name": "Repomix Pack (Windows)",
            "value": 1879,
            "range": "±55",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 1856ms, Q3: 1911ms\nAll times: 1830, 1832, 1836, 1838, 1852, 1856, 1869, 1870, 1873, 1876, 1879, 1889, 1895, 1907, 1908, 1911, 1917, 1918, 1982, 2033ms"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "koukun0120@gmail.com",
            "name": "Kazuki Yamada",
            "username": "yamadashy"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "8c0fb04ec943edddec457d70306a0eafa0f86be3",
          "message": "Merge pull request #1488 from yamadashy/renovate/codecov-codecov-action-6.x\n\nchore(deps): update codecov/codecov-action action to v6",
          "timestamp": "2026-04-18T15:18:35+09:00",
          "tree_id": "57cb11321b72d9d21ae1055e62b2a3203ad15d47",
          "url": "https://github.com/yamadashy/repomix/commit/8c0fb04ec943edddec457d70306a0eafa0f86be3"
        },
        "date": 1776493343500,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "Repomix Pack (macOS)",
            "value": 1199,
            "range": "±315",
            "unit": "ms",
            "extra": "Median of 30 runs\nQ1: 1019ms, Q3: 1334ms\nAll times: 934, 965, 965, 970, 1002, 1010, 1013, 1019, 1021, 1037, 1063, 1074, 1089, 1093, 1142, 1199, 1212, 1216, 1222, 1240, 1269, 1302, 1334, 1369, 1382, 1398, 1441, 1465, 1516, 1532ms"
          },
          {
            "name": "Repomix Pack (Linux)",
            "value": 1542,
            "range": "±49",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 1524ms, Q3: 1573ms\nAll times: 1499, 1504, 1513, 1515, 1519, 1524, 1524, 1526, 1530, 1537, 1542, 1545, 1548, 1549, 1566, 1573, 1598, 1693, 1842, 1945ms"
          },
          {
            "name": "Repomix Pack (Windows)",
            "value": 1810,
            "range": "±34",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 1794ms, Q3: 1828ms\nAll times: 1783, 1787, 1790, 1791, 1794, 1794, 1797, 1799, 1805, 1806, 1810, 1814, 1815, 1816, 1818, 1828, 1832, 1834, 1838, 1881ms"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "koukun0120@gmail.com",
            "name": "Kazuki Yamada",
            "username": "yamadashy"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "b8ef0ec8336415f77a9d181f36f90e5a237111a2",
          "message": "Merge pull request #1491 from yamadashy/renovate/major-scripts-major-dependencies\n\nchore(deps): update dependency typescript to v6",
          "timestamp": "2026-04-18T15:22:05+09:00",
          "tree_id": "b0c40b91473f246d5d6cb147195a5625c80f8952",
          "url": "https://github.com/yamadashy/repomix/commit/b8ef0ec8336415f77a9d181f36f90e5a237111a2"
        },
        "date": 1776493560055,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "Repomix Pack (macOS)",
            "value": 1046,
            "range": "±150",
            "unit": "ms",
            "extra": "Median of 30 runs\nQ1: 1008ms, Q3: 1158ms\nAll times: 960, 982, 994, 997, 1005, 1007, 1008, 1008, 1013, 1018, 1026, 1033, 1040, 1041, 1045, 1046, 1069, 1075, 1098, 1106, 1117, 1127, 1158, 1164, 1169, 1184, 1205, 1239, 1243, 1313ms"
          },
          {
            "name": "Repomix Pack (Linux)",
            "value": 1517,
            "range": "±23",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 1511ms, Q3: 1534ms\nAll times: 1483, 1499, 1506, 1507, 1508, 1511, 1512, 1512, 1512, 1516, 1517, 1518, 1524, 1526, 1527, 1534, 1535, 1554, 1559, 1569ms"
          },
          {
            "name": "Repomix Pack (Windows)",
            "value": 2082,
            "range": "±164",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 2054ms, Q3: 2218ms\nAll times: 1997, 2033, 2036, 2050, 2051, 2054, 2068, 2069, 2071, 2077, 2082, 2087, 2097, 2145, 2200, 2218, 2237, 2254, 2256, 2395ms"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "koukun0120@gmail.com",
            "name": "Kazuki Yamada",
            "username": "yamadashy"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "f2de8219ecf8a2283b38883aeffc38da980a588f",
          "message": "Merge pull request #1493 from yamadashy/feat/observability-phase2\n\nfeat(server): Log pack options and validation reject reasons",
          "timestamp": "2026-04-18T23:17:47+09:00",
          "tree_id": "e643bd20dca6c1428c334812f554f5e42269ab71",
          "url": "https://github.com/yamadashy/repomix/commit/f2de8219ecf8a2283b38883aeffc38da980a588f"
        },
        "date": 1776522000747,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "Repomix Pack (macOS)",
            "value": 1023,
            "range": "±127",
            "unit": "ms",
            "extra": "Median of 30 runs\nQ1: 983ms, Q3: 1110ms\nAll times: 927, 956, 959, 959, 969, 980, 982, 983, 984, 986, 989, 995, 998, 1008, 1016, 1023, 1025, 1036, 1053, 1056, 1076, 1093, 1110, 1111, 1142, 1142, 1193, 1199, 1237, 1342ms"
          },
          {
            "name": "Repomix Pack (Linux)",
            "value": 1586,
            "range": "±22",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 1570ms, Q3: 1592ms\nAll times: 1532, 1557, 1561, 1563, 1569, 1570, 1575, 1576, 1578, 1583, 1586, 1586, 1586, 1588, 1589, 1592, 1611, 1614, 1629, 1659ms"
          },
          {
            "name": "Repomix Pack (Windows)",
            "value": 2008,
            "range": "±84",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 1984ms, Q3: 2068ms\nAll times: 1933, 1956, 1961, 1969, 1971, 1984, 1985, 1987, 2002, 2005, 2008, 2012, 2018, 2019, 2020, 2068, 2109, 2109, 2184, 2221ms"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "koukun0120@gmail.com",
            "name": "Kazuki Yamada",
            "username": "yamadashy"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "9f6d0b5bdba0d8bea746d065cb28cff2b444b1ce",
          "message": "Merge pull request #1489 from yamadashy/perf/try-valibot\n\nperf(config): Migrate configSchema from zod to valibot (experimental)",
          "timestamp": "2026-04-19T10:39:01+09:00",
          "tree_id": "3bc3369dd07cdd1654ae8481861ab5069086eb5a",
          "url": "https://github.com/yamadashy/repomix/commit/9f6d0b5bdba0d8bea746d065cb28cff2b444b1ce"
        },
        "date": 1776562947267,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "Repomix Pack (macOS)",
            "value": 892,
            "range": "±49",
            "unit": "ms",
            "extra": "Median of 30 runs\nQ1: 877ms, Q3: 926ms\nAll times: 838, 853, 859, 865, 866, 873, 876, 877, 877, 883, 883, 885, 887, 892, 892, 892, 893, 900, 903, 904, 909, 914, 926, 932, 934, 946, 984, 993, 1037, 1050ms"
          },
          {
            "name": "Repomix Pack (Linux)",
            "value": 1436,
            "range": "±52",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 1415ms, Q3: 1467ms\nAll times: 1397, 1401, 1404, 1409, 1413, 1415, 1416, 1418, 1426, 1428, 1436, 1446, 1454, 1454, 1458, 1467, 1479, 1687, 1700, 1711ms"
          },
          {
            "name": "Repomix Pack (Windows)",
            "value": 1990,
            "range": "±84",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 1914ms, Q3: 1998ms\nAll times: 1858, 1864, 1871, 1877, 1898, 1914, 1915, 1929, 1947, 1975, 1990, 1991, 1992, 1993, 1996, 1998, 2031, 2054, 2235, 2433ms"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "koukun0120@gmail.com",
            "name": "Kazuki Yamada",
            "username": "yamadashy"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "7f54d912d2075579619bf2649bf7361e9b92c0c7",
          "message": "Merge pull request #1495 from yamadashy/renovate/root-non-major-dependencies\n\nchore(deps): update dependency @typescript/native-preview to ^7.0.0-dev.20260412.1",
          "timestamp": "2026-04-19T21:46:51+09:00",
          "tree_id": "a72ef016cdf87081ecff758f77e1481c0e4a652e",
          "url": "https://github.com/yamadashy/repomix/commit/7f54d912d2075579619bf2649bf7361e9b92c0c7"
        },
        "date": 1776602978637,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "Repomix Pack (macOS)",
            "value": 1423,
            "range": "±503",
            "unit": "ms",
            "extra": "Median of 30 runs\nQ1: 1057ms, Q3: 1560ms\nAll times: 941, 979, 989, 994, 996, 1000, 1050, 1057, 1161, 1222, 1252, 1306, 1322, 1382, 1398, 1423, 1451, 1461, 1471, 1531, 1531, 1542, 1560, 1571, 1621, 1647, 1742, 1800, 1818, 1879ms"
          },
          {
            "name": "Repomix Pack (Linux)",
            "value": 1497,
            "range": "±32",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 1481ms, Q3: 1513ms\nAll times: 1463, 1470, 1470, 1472, 1479, 1481, 1481, 1488, 1495, 1496, 1497, 1498, 1499, 1502, 1507, 1513, 1513, 1514, 1537, 1562ms"
          },
          {
            "name": "Repomix Pack (Windows)",
            "value": 1779,
            "range": "±50",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 1762ms, Q3: 1812ms\nAll times: 1758, 1760, 1761, 1762, 1762, 1762, 1763, 1769, 1774, 1775, 1779, 1784, 1786, 1788, 1788, 1812, 1812, 1812, 1815, 1818ms"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "koukun0120@gmail.com",
            "name": "Kazuki Yamada",
            "username": "yamadashy"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "caf871270fc0c4ed4ccf3ff96755c282a176106c",
          "message": "Merge pull request #1494 from yamadashy/renovate/browser-non-major-dependencies\n\nchore(deps): update dependency @typescript/native-preview to ^7.0.0-dev.20260412.1",
          "timestamp": "2026-04-19T21:47:11+09:00",
          "tree_id": "939808800c78db80ad0db8ffb492bff2b717c3f0",
          "url": "https://github.com/yamadashy/repomix/commit/caf871270fc0c4ed4ccf3ff96755c282a176106c"
        },
        "date": 1776603112718,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "Repomix Pack (macOS)",
            "value": 1484,
            "range": "±189",
            "unit": "ms",
            "extra": "Median of 30 runs\nQ1: 1404ms, Q3: 1593ms\nAll times: 1318, 1332, 1360, 1379, 1387, 1400, 1401, 1404, 1422, 1429, 1441, 1448, 1451, 1476, 1478, 1484, 1508, 1509, 1516, 1545, 1554, 1586, 1593, 1609, 1622, 1628, 1644, 1687, 1711, 2405ms"
          },
          {
            "name": "Repomix Pack (Linux)",
            "value": 1495,
            "range": "±36",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 1485ms, Q3: 1521ms\nAll times: 1448, 1449, 1460, 1474, 1484, 1485, 1486, 1489, 1492, 1494, 1495, 1496, 1499, 1505, 1516, 1521, 1525, 1526, 1535, 1728ms"
          },
          {
            "name": "Repomix Pack (Windows)",
            "value": 1489,
            "range": "±21",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 1472ms, Q3: 1493ms\nAll times: 1459, 1459, 1460, 1463, 1471, 1472, 1477, 1478, 1478, 1483, 1489, 1489, 1490, 1490, 1491, 1493, 1496, 1500, 1502, 1507ms"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "koukun0120@gmail.com",
            "name": "Kazuki Yamada",
            "username": "yamadashy"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "6dc0b0d446074771f9a1f1f7e2cffbac470dc137",
          "message": "Merge pull request #1497 from yamadashy/refactor/website-server-valibot\n\nrefactor(server): Migrate request validation from zod to valibot",
          "timestamp": "2026-04-19T22:46:59+09:00",
          "tree_id": "189208a3ecb34e596c518fe9bedd60c7d1f9305c",
          "url": "https://github.com/yamadashy/repomix/commit/6dc0b0d446074771f9a1f1f7e2cffbac470dc137"
        },
        "date": 1776606547386,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "Repomix Pack (macOS)",
            "value": 1568,
            "range": "±324",
            "unit": "ms",
            "extra": "Median of 30 runs\nQ1: 1436ms, Q3: 1760ms\nAll times: 1299, 1345, 1370, 1384, 1404, 1414, 1426, 1436, 1456, 1492, 1525, 1542, 1542, 1561, 1567, 1568, 1593, 1600, 1620, 1644, 1714, 1733, 1760, 1777, 1787, 1812, 1896, 1960, 2008, 3014ms"
          },
          {
            "name": "Repomix Pack (Linux)",
            "value": 1522,
            "range": "±38",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 1497ms, Q3: 1535ms\nAll times: 1469, 1472, 1473, 1479, 1481, 1497, 1503, 1505, 1507, 1519, 1522, 1523, 1526, 1527, 1529, 1535, 1571, 1618, 1760, 1786ms"
          },
          {
            "name": "Repomix Pack (Windows)",
            "value": 1714,
            "range": "±22",
            "unit": "ms",
            "extra": "Median of 19 runs\nQ1: 1705ms, Q3: 1727ms\nAll times: 1684, 1686, 1692, 1697, 1705, 1709, 1709, 1710, 1711, 1714, 1716, 1718, 1719, 1719, 1727, 1730, 1755, 1758, 1768ms"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "koukun0120@gmail.com",
            "name": "Kazuki Yamada",
            "username": "yamadashy"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "27016d0784e920bcf97a2af1a1c9495ca6148c98",
          "message": "Merge pull request #1504 from yamadashy/dependabot/npm_and_yarn/npm_and_yarn-707cc257f8\n\nchore(deps-dev): Bump @xmldom/xmldom from 0.9.9 to 0.9.10 in the npm_and_yarn group across 1 directory",
          "timestamp": "2026-04-24T00:19:06+09:00",
          "tree_id": "e0309a2e5ed85e0e294fc6b6ad2ede1e536b59df",
          "url": "https://github.com/yamadashy/repomix/commit/27016d0784e920bcf97a2af1a1c9495ca6148c98"
        },
        "date": 1776957746269,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "Repomix Pack (macOS)",
            "value": 1145,
            "range": "±314",
            "unit": "ms",
            "extra": "Median of 30 runs\nQ1: 987ms, Q3: 1301ms\nAll times: 899, 914, 946, 951, 959, 973, 984, 987, 987, 1013, 1026, 1038, 1083, 1100, 1108, 1145, 1198, 1227, 1244, 1247, 1261, 1273, 1301, 1315, 1322, 1367, 1465, 1499, 1540, 1541ms"
          },
          {
            "name": "Repomix Pack (Linux)",
            "value": 1424,
            "range": "±23",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 1410ms, Q3: 1433ms\nAll times: 1397, 1403, 1403, 1403, 1404, 1410, 1415, 1415, 1416, 1422, 1424, 1427, 1428, 1432, 1432, 1433, 1437, 1445, 1446, 1456ms"
          },
          {
            "name": "Repomix Pack (Windows)",
            "value": 1877,
            "range": "±94",
            "unit": "ms",
            "extra": "Median of 19 runs\nQ1: 1862ms, Q3: 1956ms\nAll times: 1817, 1822, 1850, 1860, 1862, 1862, 1872, 1873, 1875, 1877, 1893, 1926, 1933, 1935, 1956, 1961, 1968, 1990, 2274ms"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "koukun0120@gmail.com",
            "name": "Kazuki Yamada",
            "username": "yamadashy"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "bb605a7067bd1557ceebda01e0add9c592a7b8eb",
          "message": "Merge pull request #1509 from yamadashy/renovate/homebrew-actions-digest\n\nchore(deps): update homebrew/actions digest to f1cc9df",
          "timestamp": "2026-04-25T18:16:01+09:00",
          "tree_id": "e621d60ea995ae9b0a28ecde4c0753b18f23b75b",
          "url": "https://github.com/yamadashy/repomix/commit/bb605a7067bd1557ceebda01e0add9c592a7b8eb"
        },
        "date": 1777108728286,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "Repomix Pack (macOS)",
            "value": 875,
            "range": "±49",
            "unit": "ms",
            "extra": "Median of 30 runs\nQ1: 858ms, Q3: 907ms\nAll times: 839, 843, 852, 852, 852, 855, 856, 858, 860, 866, 867, 869, 870, 872, 875, 875, 880, 880, 889, 902, 904, 906, 907, 911, 927, 929, 938, 955, 964, 1056ms"
          },
          {
            "name": "Repomix Pack (Linux)",
            "value": 1487,
            "range": "±27",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 1477ms, Q3: 1504ms\nAll times: 1470, 1471, 1474, 1474, 1477, 1477, 1479, 1482, 1485, 1485, 1487, 1495, 1496, 1501, 1503, 1504, 1511, 1512, 1519, 1567ms"
          },
          {
            "name": "Repomix Pack (Windows)",
            "value": 1810,
            "range": "±118",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 1772ms, Q3: 1890ms\nAll times: 1760, 1762, 1764, 1767, 1771, 1772, 1777, 1778, 1792, 1801, 1810, 1812, 1822, 1828, 1879, 1890, 1913, 1951, 2023, 2072ms"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "koukun0120@gmail.com",
            "name": "Kazuki Yamada",
            "username": "yamadashy"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "ed18a8c54458879766a62ea964ee692f76c7bd6a",
          "message": "Merge pull request #1512 from yamadashy/renovate/crate-ci-typos-1.x\n\nchore(deps): update crate-ci/typos action to v1.45.1",
          "timestamp": "2026-04-25T18:16:49+09:00",
          "tree_id": "1f4cacd2a14b3b2bb9109f2655ef610ff3ef03ff",
          "url": "https://github.com/yamadashy/repomix/commit/ed18a8c54458879766a62ea964ee692f76c7bd6a"
        },
        "date": 1777108897499,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "Repomix Pack (macOS)",
            "value": 1276,
            "range": "±314",
            "unit": "ms",
            "extra": "Median of 30 runs\nQ1: 1094ms, Q3: 1408ms\nAll times: 986, 992, 1014, 1025, 1032, 1050, 1085, 1094, 1095, 1153, 1159, 1183, 1219, 1235, 1255, 1276, 1281, 1350, 1383, 1389, 1391, 1405, 1408, 1432, 1524, 1537, 1637, 1663, 1681, 1702ms"
          },
          {
            "name": "Repomix Pack (Linux)",
            "value": 1391,
            "range": "±28",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 1382ms, Q3: 1410ms\nAll times: 1372, 1373, 1377, 1379, 1382, 1382, 1382, 1386, 1387, 1390, 1391, 1393, 1394, 1396, 1405, 1410, 1422, 1424, 1434, 1437ms"
          },
          {
            "name": "Repomix Pack (Windows)",
            "value": 1875,
            "range": "±14",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 1868ms, Q3: 1882ms\nAll times: 1848, 1853, 1861, 1866, 1866, 1868, 1869, 1870, 1871, 1873, 1875, 1875, 1880, 1881, 1881, 1882, 1887, 1894, 1897, 1899ms"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "koukun0120@gmail.com",
            "name": "Kazuki Yamada",
            "username": "yamadashy"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "3ea06cb1080fa18ad421b4886f7e5deba06998cb",
          "message": "Merge pull request #1513 from yamadashy/dependabot/npm_and_yarn/browser/npm_and_yarn-87d6b5a2fd\n\nchore(deps): Bump the npm_and_yarn group across 2 directories with 1 update",
          "timestamp": "2026-04-25T20:07:33+09:00",
          "tree_id": "d387086ba4496e01b616543a304cfa0fd133a83f",
          "url": "https://github.com/yamadashy/repomix/commit/3ea06cb1080fa18ad421b4886f7e5deba06998cb"
        },
        "date": 1777115409424,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "Repomix Pack (macOS)",
            "value": 1429,
            "range": "±181",
            "unit": "ms",
            "extra": "Median of 30 runs\nQ1: 1354ms, Q3: 1535ms\nAll times: 1249, 1298, 1306, 1334, 1334, 1345, 1347, 1354, 1356, 1374, 1395, 1398, 1417, 1417, 1428, 1429, 1455, 1456, 1467, 1470, 1515, 1530, 1535, 1573, 1575, 1594, 1605, 1631, 1735, 1791ms"
          },
          {
            "name": "Repomix Pack (Linux)",
            "value": 1470,
            "range": "±64",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 1466ms, Q3: 1530ms\nAll times: 1437, 1439, 1448, 1459, 1466, 1466, 1467, 1467, 1467, 1470, 1470, 1471, 1495, 1495, 1525, 1530, 1535, 1603, 1726, 1836ms"
          },
          {
            "name": "Repomix Pack (Windows)",
            "value": 1754,
            "range": "±40",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 1744ms, Q3: 1784ms\nAll times: 1720, 1724, 1728, 1737, 1737, 1744, 1747, 1748, 1751, 1753, 1754, 1754, 1760, 1764, 1779, 1784, 1787, 1787, 1803, 1803ms"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "koukun0120@gmail.com",
            "name": "Kazuki Yamada",
            "username": "yamadashy"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "054b9c930fb2c818fb20457ae4713827bb3e4266",
          "message": "Merge pull request #1506 from yamadashy/claude/determined-mayer-TP4HF\n\nperf(core): Automated performance tuning by Claude",
          "timestamp": "2026-04-26T17:02:38+09:00",
          "tree_id": "27ff96d1886586b80e5db0b0f270ae49f767fd0c",
          "url": "https://github.com/yamadashy/repomix/commit/054b9c930fb2c818fb20457ae4713827bb3e4266"
        },
        "date": 1777190665044,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "Repomix Pack (macOS)",
            "value": 921,
            "range": "±41",
            "unit": "ms",
            "extra": "Median of 30 runs\nQ1: 901ms, Q3: 942ms\nAll times: 883, 884, 889, 892, 897, 898, 898, 901, 905, 906, 907, 908, 911, 912, 914, 921, 924, 931, 932, 936, 937, 938, 942, 945, 952, 973, 997, 1053, 1180, 1232ms"
          },
          {
            "name": "Repomix Pack (Linux)",
            "value": 1351,
            "range": "±19",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 1344ms, Q3: 1363ms\nAll times: 1326, 1333, 1338, 1339, 1343, 1344, 1347, 1347, 1348, 1349, 1351, 1353, 1355, 1357, 1361, 1363, 1367, 1378, 1477, 1606ms"
          },
          {
            "name": "Repomix Pack (Windows)",
            "value": 1762,
            "range": "±24",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 1753ms, Q3: 1777ms\nAll times: 1734, 1735, 1744, 1745, 1750, 1753, 1755, 1756, 1758, 1760, 1762, 1764, 1775, 1775, 1777, 1777, 1780, 1784, 1793, 1795ms"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "koukun0120@gmail.com",
            "name": "Kazuki Yamada",
            "username": "yamadashy"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "1dd7082779810d4692807aec63196aad35d83b62",
          "message": "Merge pull request #1500 from yamadashy/perf/extract-token-encodings\n\nperf(config): Extract TOKEN_ENCODINGS to avoid gpt-tokenizer load at startup",
          "timestamp": "2026-04-26T18:19:42+09:00",
          "tree_id": "3665ef1d3a596221159195d8b8e005e1ae51df27",
          "url": "https://github.com/yamadashy/repomix/commit/1dd7082779810d4692807aec63196aad35d83b62"
        },
        "date": 1777195335302,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "Repomix Pack (macOS)",
            "value": 862,
            "range": "±27",
            "unit": "ms",
            "extra": "Median of 30 runs\nQ1: 846ms, Q3: 873ms\nAll times: 826, 828, 833, 833, 834, 837, 845, 846, 846, 848, 848, 856, 857, 858, 860, 862, 863, 863, 864, 864, 866, 873, 873, 874, 881, 885, 909, 921, 939, 1024ms"
          },
          {
            "name": "Repomix Pack (Linux)",
            "value": 1445,
            "range": "±23",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 1427ms, Q3: 1450ms\nAll times: 1390, 1411, 1422, 1424, 1426, 1427, 1428, 1440, 1441, 1442, 1445, 1446, 1446, 1448, 1448, 1450, 1456, 1473, 1477, 1572ms"
          },
          {
            "name": "Repomix Pack (Windows)",
            "value": 1867,
            "range": "±114",
            "unit": "ms",
            "extra": "Median of 19 runs\nQ1: 1849ms, Q3: 1963ms\nAll times: 1813, 1826, 1839, 1844, 1849, 1851, 1854, 1865, 1867, 1867, 1887, 1890, 1897, 1900, 1963, 1964, 2394, 2403, 2627ms"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "koukun0120@gmail.com",
            "name": "Kazuki Yamada",
            "username": "yamadashy"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "28b57679262ee6816d8f937dc87e70369e84ff44",
          "message": "Merge pull request #1516 from yamadashy/claude/sleepy-tesla-vUjfm\n\nperf(core): Automated performance tuning by Claude",
          "timestamp": "2026-04-26T18:41:58+09:00",
          "tree_id": "72fabf0e3792edffa560070757abd7c5378e9340",
          "url": "https://github.com/yamadashy/repomix/commit/28b57679262ee6816d8f937dc87e70369e84ff44"
        },
        "date": 1777196634075,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "Repomix Pack (macOS)",
            "value": 819,
            "range": "±33",
            "unit": "ms",
            "extra": "Median of 30 runs\nQ1: 805ms, Q3: 838ms\nAll times: 788, 790, 792, 796, 802, 803, 805, 805, 809, 811, 812, 814, 816, 817, 818, 819, 820, 823, 829, 829, 834, 837, 838, 842, 845, 854, 909, 936, 972, 1292ms"
          },
          {
            "name": "Repomix Pack (Linux)",
            "value": 1062,
            "range": "±25",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 1045ms, Q3: 1070ms\nAll times: 1023, 1034, 1037, 1038, 1040, 1045, 1048, 1055, 1056, 1056, 1062, 1063, 1066, 1067, 1068, 1070, 1080, 1080, 1096, 1206ms"
          },
          {
            "name": "Repomix Pack (Windows)",
            "value": 1370,
            "range": "±22",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 1362ms, Q3: 1384ms\nAll times: 1348, 1355, 1360, 1360, 1361, 1362, 1363, 1365, 1368, 1369, 1370, 1373, 1378, 1381, 1381, 1384, 1386, 1389, 1400, 1425ms"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "koukun0120@gmail.com",
            "name": "Kazuki Yamada",
            "username": "yamadashy"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "458fd8fc6ea4016eac0595586f1ccd537d7c9e28",
          "message": "Merge pull request #1518 from yamadashy/test/improve-coverage\n\ntest: Raise overall coverage from 87.9% to 90.1%",
          "timestamp": "2026-04-26T23:02:31+09:00",
          "tree_id": "8085288796d11de3e3e3542ca62917706dbee7c6",
          "url": "https://github.com/yamadashy/repomix/commit/458fd8fc6ea4016eac0595586f1ccd537d7c9e28"
        },
        "date": 1777212284337,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "Repomix Pack (macOS)",
            "value": 830,
            "range": "±70",
            "unit": "ms",
            "extra": "Median of 30 runs\nQ1: 816ms, Q3: 886ms\nAll times: 806, 806, 808, 810, 812, 815, 815, 816, 818, 821, 822, 825, 827, 828, 829, 830, 833, 833, 837, 843, 869, 880, 886, 897, 925, 937, 981, 982, 1006, 1167ms"
          },
          {
            "name": "Repomix Pack (Linux)",
            "value": 1371,
            "range": "±15",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 1366ms, Q3: 1381ms\nAll times: 1350, 1355, 1361, 1364, 1365, 1366, 1369, 1369, 1370, 1370, 1371, 1374, 1375, 1376, 1378, 1381, 1388, 1393, 1400, 1483ms"
          },
          {
            "name": "Repomix Pack (Windows)",
            "value": 1689,
            "range": "±41",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 1681ms, Q3: 1722ms\nAll times: 1656, 1666, 1675, 1678, 1681, 1681, 1687, 1687, 1689, 1689, 1689, 1716, 1719, 1719, 1719, 1722, 1735, 1739, 1749, 1775ms"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "koukun0120@gmail.com",
            "name": "Kazuki Yamada",
            "username": "yamadashy"
          },
          "committer": {
            "email": "koukun0120@gmail.com",
            "name": "Kazuki Yamada",
            "username": "yamadashy"
          },
          "distinct": true,
          "id": "7dfd2b96657cc88ff60b8ec1fd88b467aa1f8aba",
          "message": "1.14.0",
          "timestamp": "2026-04-26T23:04:36+09:00",
          "tree_id": "32caaa33ce128e019313d6503d78fe49367f33c5",
          "url": "https://github.com/yamadashy/repomix/commit/7dfd2b96657cc88ff60b8ec1fd88b467aa1f8aba"
        },
        "date": 1777212421020,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "Repomix Pack (macOS)",
            "value": 875,
            "range": "±46",
            "unit": "ms",
            "extra": "Median of 30 runs\nQ1: 845ms, Q3: 891ms\nAll times: 829, 834, 837, 837, 840, 841, 843, 845, 846, 854, 854, 856, 860, 862, 870, 875, 880, 884, 887, 887, 888, 891, 891, 901, 905, 954, 1047, 1058, 1111, 1279ms"
          },
          {
            "name": "Repomix Pack (Linux)",
            "value": 1405,
            "range": "±30",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 1390ms, Q3: 1420ms\nAll times: 1372, 1373, 1381, 1386, 1389, 1390, 1391, 1395, 1399, 1405, 1405, 1408, 1409, 1412, 1416, 1420, 1422, 1442, 1443, 1448ms"
          },
          {
            "name": "Repomix Pack (Windows)",
            "value": 1787,
            "range": "±25",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 1784ms, Q3: 1809ms\nAll times: 1776, 1777, 1779, 1780, 1783, 1784, 1784, 1785, 1786, 1786, 1787, 1793, 1794, 1799, 1808, 1809, 1812, 1818, 1821, 1875ms"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "koukun0120@gmail.com",
            "name": "Kazuki Yamada",
            "username": "yamadashy"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "403f4b816eda94fe33a1f7b76eb93b7f61b59ca1",
          "message": "Merge pull request #1523 from yamadashy/docs/release-v1.14.0\n\ndocs(release): Add v1.14.0 release notes",
          "timestamp": "2026-04-30T00:00:26+09:00",
          "tree_id": "8fdaf42e85abd03f0ce79a6495d21cc086690feb",
          "url": "https://github.com/yamadashy/repomix/commit/403f4b816eda94fe33a1f7b76eb93b7f61b59ca1"
        },
        "date": 1777474937706,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "Repomix Pack (macOS)",
            "value": 959,
            "range": "±137",
            "unit": "ms",
            "extra": "Median of 30 runs\nQ1: 921ms, Q3: 1058ms\nAll times: 834, 877, 878, 893, 916, 919, 921, 921, 922, 926, 927, 928, 945, 950, 954, 959, 974, 980, 988, 1001, 1008, 1026, 1058, 1102, 1156, 1159, 1167, 1188, 1301, 1361ms"
          },
          {
            "name": "Repomix Pack (Linux)",
            "value": 1469,
            "range": "±44",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 1445ms, Q3: 1489ms\nAll times: 1426, 1427, 1431, 1433, 1442, 1445, 1446, 1448, 1456, 1459, 1469, 1476, 1479, 1485, 1487, 1489, 1498, 1512, 1518, 1534ms"
          },
          {
            "name": "Repomix Pack (Windows)",
            "value": 1757,
            "range": "±16",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 1748ms, Q3: 1764ms\nAll times: 1723, 1733, 1734, 1743, 1745, 1748, 1748, 1750, 1751, 1757, 1757, 1758, 1759, 1760, 1763, 1764, 1768, 1775, 1788, 1796ms"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "koukun0120@gmail.com",
            "name": "Kazuki Yamada",
            "username": "yamadashy"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "758ab51bac0bbca668e073982f3eef423173a8f0",
          "message": "Merge pull request #1521 from yamadashy/claude/sleepy-tesla-LdYQq\n\nperf(core): Automated performance tuning by Claude",
          "timestamp": "2026-04-30T00:46:07+09:00",
          "tree_id": "5a02c96a3f72c02f459aaf39b1f5b2e46979fb50",
          "url": "https://github.com/yamadashy/repomix/commit/758ab51bac0bbca668e073982f3eef423173a8f0"
        },
        "date": 1777477756656,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "Repomix Pack (macOS)",
            "value": 982,
            "range": "±196",
            "unit": "ms",
            "extra": "Median of 30 runs\nQ1: 867ms, Q3: 1063ms\nAll times: 844, 846, 848, 851, 861, 863, 867, 867, 871, 875, 876, 902, 935, 955, 962, 982, 987, 1014, 1020, 1032, 1040, 1059, 1063, 1072, 1099, 1115, 1141, 1152, 1194, 1224ms"
          },
          {
            "name": "Repomix Pack (Linux)",
            "value": 1490,
            "range": "±26",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 1477ms, Q3: 1503ms\nAll times: 1455, 1461, 1471, 1471, 1475, 1477, 1478, 1481, 1483, 1487, 1490, 1496, 1497, 1497, 1501, 1503, 1507, 1509, 1511, 1511ms"
          },
          {
            "name": "Repomix Pack (Windows)",
            "value": 1756,
            "range": "±46",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 1721ms, Q3: 1767ms\nAll times: 1708, 1709, 1714, 1715, 1716, 1721, 1730, 1746, 1749, 1750, 1756, 1761, 1762, 1763, 1766, 1767, 1775, 1779, 1802, 1806ms"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "koukun0120@gmail.com",
            "name": "Kazuki Yamada",
            "username": "yamadashy"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "253b95fba5a7117ebfbee5147a4861746459aad6",
          "message": "Merge pull request #1525 from yamadashy/feat/nix-flake-devshell\n\nfeat(nix): Add Nix flake with development shell",
          "timestamp": "2026-05-01T00:41:32+09:00",
          "tree_id": "d94fd2a6bab89f43b201cc6132c3dc7ddf64894c",
          "url": "https://github.com/yamadashy/repomix/commit/253b95fba5a7117ebfbee5147a4861746459aad6"
        },
        "date": 1777563855321,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "Repomix Pack (macOS)",
            "value": 907,
            "range": "±178",
            "unit": "ms",
            "extra": "Median of 30 runs\nQ1: 850ms, Q3: 1028ms\nAll times: 816, 817, 833, 843, 845, 845, 848, 850, 851, 855, 866, 870, 872, 874, 887, 907, 909, 914, 930, 955, 997, 1019, 1028, 1047, 1064, 1070, 1081, 1098, 1113, 1199ms"
          },
          {
            "name": "Repomix Pack (Linux)",
            "value": 1407,
            "range": "±34",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 1391ms, Q3: 1425ms\nAll times: 1353, 1368, 1371, 1384, 1389, 1391, 1400, 1401, 1403, 1405, 1407, 1411, 1415, 1421, 1423, 1425, 1429, 1440, 1443, 1631ms"
          },
          {
            "name": "Repomix Pack (Windows)",
            "value": 1743,
            "range": "±28",
            "unit": "ms",
            "extra": "Median of 19 runs\nQ1: 1729ms, Q3: 1757ms\nAll times: 1706, 1723, 1727, 1727, 1729, 1730, 1731, 1733, 1739, 1743, 1747, 1749, 1750, 1752, 1757, 1759, 1763, 1764, 1765ms"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "koukun0120@gmail.com",
            "name": "Kazuki Yamada",
            "username": "yamadashy"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "1dcbd51abecde6afe95ef1140a0265cf2542b559",
          "message": "Merge pull request #1529 from yamadashy/renovate/homebrew-actions-digest\n\nchore(deps): update homebrew/actions digest to 51347a6",
          "timestamp": "2026-05-02T11:04:55+09:00",
          "tree_id": "575678320625fc93ea9ad49fac791bb752d528a8",
          "url": "https://github.com/yamadashy/repomix/commit/1dcbd51abecde6afe95ef1140a0265cf2542b559"
        },
        "date": 1777687807307,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "Repomix Pack (macOS)",
            "value": 1003,
            "range": "±234",
            "unit": "ms",
            "extra": "Median of 30 runs\nQ1: 904ms, Q3: 1138ms\nAll times: 844, 847, 868, 880, 886, 893, 894, 904, 915, 926, 935, 946, 946, 954, 990, 1003, 1009, 1010, 1018, 1064, 1098, 1136, 1138, 1140, 1171, 1176, 1182, 1192, 1207, 1255ms"
          },
          {
            "name": "Repomix Pack (Linux)",
            "value": 1370,
            "range": "±27",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 1353ms, Q3: 1380ms\nAll times: 1341, 1347, 1347, 1351, 1352, 1353, 1356, 1357, 1361, 1368, 1370, 1370, 1372, 1373, 1373, 1380, 1387, 1411, 1414, 1430ms"
          },
          {
            "name": "Repomix Pack (Windows)",
            "value": 1315,
            "range": "±22",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 1300ms, Q3: 1322ms\nAll times: 1290, 1296, 1296, 1299, 1299, 1300, 1304, 1309, 1310, 1312, 1315, 1316, 1316, 1318, 1321, 1322, 1326, 1333, 1334, 1353ms"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "koukun0120@gmail.com",
            "name": "Kazuki Yamada",
            "username": "yamadashy"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "3d606eabb8cce38953cc3c7a0ab6705bbb841b33",
          "message": "Merge pull request #1532 from yamadashy/renovate/browser-non-major-dependencies\n\nchore(deps): update browser non-major dependencies",
          "timestamp": "2026-05-02T11:05:59+09:00",
          "tree_id": "cec232e9ea931e5c5d231658a2539748d1da30ed",
          "url": "https://github.com/yamadashy/repomix/commit/3d606eabb8cce38953cc3c7a0ab6705bbb841b33"
        },
        "date": 1777687942775,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "Repomix Pack (macOS)",
            "value": 797,
            "range": "±17",
            "unit": "ms",
            "extra": "Median of 30 runs\nQ1: 788ms, Q3: 805ms\nAll times: 765, 768, 775, 776, 781, 782, 784, 788, 789, 790, 792, 792, 792, 793, 794, 797, 801, 802, 802, 802, 804, 804, 805, 812, 814, 816, 860, 896, 898, 917ms"
          },
          {
            "name": "Repomix Pack (Linux)",
            "value": 1394,
            "range": "±31",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 1385ms, Q3: 1416ms\nAll times: 1362, 1373, 1379, 1380, 1384, 1385, 1392, 1392, 1393, 1393, 1394, 1397, 1407, 1408, 1413, 1416, 1421, 1429, 1436, 1470ms"
          },
          {
            "name": "Repomix Pack (Windows)",
            "value": 1823,
            "range": "±41",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 1806ms, Q3: 1847ms\nAll times: 1794, 1800, 1801, 1804, 1804, 1806, 1810, 1816, 1817, 1821, 1823, 1835, 1844, 1846, 1846, 1847, 1851, 1857, 1880, 1886ms"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "koukun0120@gmail.com",
            "name": "Kazuki Yamada",
            "username": "yamadashy"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "3fbe25f30e1d599a46695b4951fa419e1b52761d",
          "message": "Merge pull request #1535 from yamadashy/renovate/github-codeql-action-4.x\n\nchore(deps): update github/codeql-action action to v4.35.2",
          "timestamp": "2026-05-03T15:16:19+09:00",
          "tree_id": "29950cbca0d5b4fff670d66a1aea956214c61946",
          "url": "https://github.com/yamadashy/repomix/commit/3fbe25f30e1d599a46695b4951fa419e1b52761d"
        },
        "date": 1777789230401,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "Repomix Pack (macOS)",
            "value": 5181,
            "range": "±1641",
            "unit": "ms",
            "extra": "Median of 30 runs\nQ1: 4018ms, Q3: 5659ms\nAll times: 3300, 3364, 3499, 3602, 3782, 3815, 4013, 4018, 4199, 4246, 4348, 4591, 4725, 5114, 5164, 5181, 5259, 5299, 5424, 5538, 5547, 5550, 5659, 6010, 6138, 6189, 6309, 6334, 6515, 7152ms"
          },
          {
            "name": "Repomix Pack (Linux)",
            "value": 4392,
            "range": "±350",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 4086ms, Q3: 4436ms\nAll times: 4011, 4059, 4067, 4074, 4077, 4086, 4089, 4090, 4094, 4112, 4392, 4403, 4419, 4422, 4430, 4436, 4446, 4455, 4484, 4486ms"
          },
          {
            "name": "Repomix Pack (Windows)",
            "value": 1849,
            "range": "±28",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 1835ms, Q3: 1863ms\nAll times: 1819, 1823, 1825, 1832, 1832, 1835, 1836, 1841, 1843, 1844, 1849, 1854, 1857, 1859, 1859, 1863, 1874, 1877, 1881, 1887ms"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "koukun0120@gmail.com",
            "name": "Kazuki Yamada",
            "username": "yamadashy"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "afd329561fd889265f173fad40cb4a9e149bbe34",
          "message": "Merge pull request #1536 from yamadashy/chore/mark-skills-internal\n\nchore(skills): Mark agent-memory and contextual-commit as internal",
          "timestamp": "2026-05-03T15:43:06+09:00",
          "tree_id": "2d496ca7038384c8fa998775d3e2ceb6b01c0338",
          "url": "https://github.com/yamadashy/repomix/commit/afd329561fd889265f173fad40cb4a9e149bbe34"
        },
        "date": 1777790763083,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "Repomix Pack (macOS)",
            "value": 4034,
            "range": "±1807",
            "unit": "ms",
            "extra": "Median of 30 runs\nQ1: 2952ms, Q3: 4759ms\nAll times: 2225, 2248, 2276, 2422, 2578, 2730, 2819, 2952, 3373, 3475, 3782, 3810, 3844, 3870, 4018, 4034, 4170, 4180, 4280, 4295, 4490, 4642, 4759, 5226, 5469, 5527, 5673, 6214, 6672, 6748ms"
          },
          {
            "name": "Repomix Pack (Linux)",
            "value": 4077,
            "range": "±351",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 4030ms, Q3: 4381ms\nAll times: 3995, 4005, 4009, 4018, 4021, 4030, 4039, 4060, 4062, 4066, 4077, 4337, 4359, 4365, 4370, 4381, 4391, 4394, 4414, 4443ms"
          },
          {
            "name": "Repomix Pack (Windows)",
            "value": 1875,
            "range": "±137",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 1842ms, Q3: 1979ms\nAll times: 1812, 1822, 1829, 1829, 1837, 1842, 1852, 1856, 1857, 1875, 1875, 1899, 1940, 1945, 1948, 1979, 2124, 2284, 2341, 2405ms"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "koukun0120@gmail.com",
            "name": "Kazuki Yamada",
            "username": "yamadashy"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "b743c9659c81b5229a56df672221ea17f3c3bbdb",
          "message": "Merge pull request #1543 from yamadashy/chore/codex-review-loop-command\n\nchore(agents): Add codex-review-loop command",
          "timestamp": "2026-05-05T16:22:31+09:00",
          "tree_id": "7ca2cc36fe32048c8cb1321fbd3d94202f966783",
          "url": "https://github.com/yamadashy/repomix/commit/b743c9659c81b5229a56df672221ea17f3c3bbdb"
        },
        "date": 1777965935633,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "Repomix Pack (macOS)",
            "value": 3670,
            "range": "±1533",
            "unit": "ms",
            "extra": "Median of 30 runs\nQ1: 2899ms, Q3: 4432ms\nAll times: 2198, 2301, 2306, 2348, 2447, 2455, 2713, 2899, 3000, 3030, 3099, 3293, 3431, 3484, 3533, 3670, 3862, 3870, 3902, 4046, 4104, 4411, 4432, 4624, 4894, 4962, 5330, 7083, 7125, 7469ms"
          },
          {
            "name": "Repomix Pack (Linux)",
            "value": 4405,
            "range": "±34",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 4389ms, Q3: 4423ms\nAll times: 4304, 4336, 4371, 4371, 4375, 4389, 4395, 4402, 4402, 4402, 4405, 4408, 4415, 4418, 4419, 4423, 4428, 4430, 4442, 4449ms"
          },
          {
            "name": "Repomix Pack (Windows)",
            "value": 1788,
            "range": "±22",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 1779ms, Q3: 1801ms\nAll times: 1746, 1757, 1759, 1771, 1771, 1779, 1780, 1783, 1785, 1786, 1788, 1795, 1797, 1797, 1799, 1801, 1828, 1854, 2103, 2285ms"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "koukun0120@gmail.com",
            "name": "Kazuki Yamada",
            "username": "yamadashy"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "7df0b1ba913a10786027625094f342eee69e9ca3",
          "message": "Merge pull request #1542 from yamadashy/perf/isbinaryfile-utf8-fastpath\n\nperf(file): Try UTF-8 decode before isBinaryFile to dodge protobuf-detector pathological case",
          "timestamp": "2026-05-06T00:28:16+09:00",
          "tree_id": "3c17b24da237868643088fcf5c83363ddaf34de6",
          "url": "https://github.com/yamadashy/repomix/commit/7df0b1ba913a10786027625094f342eee69e9ca3"
        },
        "date": 1777995055554,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "Repomix Pack (macOS)",
            "value": 953,
            "range": "±136",
            "unit": "ms",
            "extra": "Median of 30 runs\nQ1: 923ms, Q3: 1059ms\nAll times: 868, 869, 871, 880, 884, 893, 919, 923, 924, 925, 929, 941, 942, 944, 951, 953, 961, 981, 1010, 1017, 1025, 1027, 1059, 1066, 1089, 1102, 1112, 1120, 1130, 1135ms"
          },
          {
            "name": "Repomix Pack (Linux)",
            "value": 1371,
            "range": "±24",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 1361ms, Q3: 1385ms\nAll times: 1336, 1339, 1349, 1355, 1361, 1361, 1366, 1366, 1367, 1369, 1371, 1375, 1378, 1379, 1382, 1385, 1387, 1395, 1398, 1401ms"
          },
          {
            "name": "Repomix Pack (Windows)",
            "value": 1885,
            "range": "±52",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 1868ms, Q3: 1920ms\nAll times: 1839, 1841, 1851, 1859, 1863, 1868, 1872, 1877, 1880, 1885, 1885, 1888, 1900, 1900, 1912, 1920, 1921, 1926, 1957, 1988ms"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "koukun0120@gmail.com",
            "name": "Kazuki Yamada",
            "username": "yamadashy"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "55f43dedfdffe27a205fea4d46c72042ba6aacb2",
          "message": "Merge pull request #1534 from yamadashy/renovate/scripts-non-major-dependencies\n\nchore(deps): update dependency typescript to ^6.0.3",
          "timestamp": "2026-05-06T00:48:26+09:00",
          "tree_id": "b25fd0248c063a34531eb527e54ded121bab5208",
          "url": "https://github.com/yamadashy/repomix/commit/55f43dedfdffe27a205fea4d46c72042ba6aacb2"
        },
        "date": 1777996223198,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "Repomix Pack (macOS)",
            "value": 1032,
            "range": "±151",
            "unit": "ms",
            "extra": "Median of 30 runs\nQ1: 987ms, Q3: 1138ms\nAll times: 918, 933, 935, 948, 958, 962, 964, 987, 991, 992, 1002, 1002, 1008, 1012, 1026, 1032, 1034, 1055, 1075, 1085, 1104, 1134, 1138, 1152, 1161, 1194, 1231, 1301, 1309, 1523ms"
          },
          {
            "name": "Repomix Pack (Linux)",
            "value": 1439,
            "range": "±42",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 1417ms, Q3: 1459ms\nAll times: 1390, 1404, 1411, 1413, 1415, 1417, 1419, 1433, 1435, 1436, 1439, 1440, 1449, 1452, 1457, 1459, 1482, 1499, 1510, 1524ms"
          },
          {
            "name": "Repomix Pack (Windows)",
            "value": 1712,
            "range": "±35",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 1693ms, Q3: 1728ms\nAll times: 1670, 1674, 1676, 1684, 1693, 1693, 1698, 1699, 1699, 1708, 1712, 1721, 1722, 1722, 1726, 1728, 1741, 1742, 1754, 1782ms"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "koukun0120@gmail.com",
            "name": "Kazuki Yamada",
            "username": "yamadashy"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "b99706131b26b68e0d72aab7f93fccebad1460c0",
          "message": "Merge pull request #1515 from yamadashy/feat/dart-extra-definitions\n\nfeat(core): Capture mixin, typedef, getter, setter, and factory in Dart query",
          "timestamp": "2026-05-06T22:28:35+09:00",
          "tree_id": "01b750aa212658cce3cbc004558584657d90cd08",
          "url": "https://github.com/yamadashy/repomix/commit/b99706131b26b68e0d72aab7f93fccebad1460c0"
        },
        "date": 1778074242895,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "Repomix Pack (macOS)",
            "value": 830,
            "range": "±33",
            "unit": "ms",
            "extra": "Median of 30 runs\nQ1: 814ms, Q3: 847ms\nAll times: 792, 796, 798, 801, 802, 805, 812, 814, 814, 817, 820, 820, 824, 827, 828, 830, 831, 831, 836, 842, 846, 847, 847, 852, 859, 877, 905, 935, 1078, 1152ms"
          },
          {
            "name": "Repomix Pack (Linux)",
            "value": 1400,
            "range": "±18",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 1395ms, Q3: 1413ms\nAll times: 1376, 1377, 1379, 1386, 1386, 1395, 1395, 1398, 1400, 1400, 1400, 1403, 1403, 1408, 1410, 1413, 1417, 1430, 1435, 1437ms"
          },
          {
            "name": "Repomix Pack (Windows)",
            "value": 1706,
            "range": "±16",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 1697ms, Q3: 1713ms\nAll times: 1678, 1690, 1693, 1693, 1696, 1697, 1701, 1704, 1705, 1706, 1706, 1708, 1708, 1711, 1712, 1713, 1716, 1723, 1726, 1728ms"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "koukun0120@gmail.com",
            "name": "Kazuki Yamada",
            "username": "yamadashy"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "4caea59b2a967d6f6cb21b17d194dbd6f967464a",
          "message": "Merge pull request #1556 from yamadashy/feat/drop-node-20-add-26\n\nchore(deps): Drop Node.js 20, add Node.js 26 support",
          "timestamp": "2026-05-09T21:16:27+09:00",
          "tree_id": "02892aec790a5d71524c7039b9deb43b1eaee428",
          "url": "https://github.com/yamadashy/repomix/commit/4caea59b2a967d6f6cb21b17d194dbd6f967464a"
        },
        "date": 1778329143665,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "Repomix Pack (macOS)",
            "value": 1103,
            "range": "±336",
            "unit": "ms",
            "extra": "Median of 30 runs\nQ1: 988ms, Q3: 1324ms\nAll times: 927, 946, 947, 958, 959, 972, 974, 988, 999, 1009, 1012, 1014, 1037, 1082, 1100, 1103, 1118, 1148, 1161, 1190, 1221, 1233, 1324, 1332, 1343, 1445, 1446, 1470, 1477, 1628ms"
          },
          {
            "name": "Repomix Pack (Linux)",
            "value": 1415,
            "range": "±32",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 1406ms, Q3: 1438ms\nAll times: 1377, 1390, 1392, 1394, 1395, 1406, 1407, 1412, 1412, 1414, 1415, 1422, 1429, 1429, 1432, 1438, 1438, 1441, 1458, 1505ms"
          },
          {
            "name": "Repomix Pack (Windows)",
            "value": 1686,
            "range": "±20",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 1676ms, Q3: 1696ms\nAll times: 1658, 1664, 1665, 1669, 1674, 1676, 1682, 1683, 1684, 1685, 1686, 1686, 1689, 1691, 1692, 1696, 1697, 1700, 1710, 1716ms"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "koukun0120@gmail.com",
            "name": "Kazuki Yamada",
            "username": "yamadashy"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "d443d16b72a71788b2b030eb484270fae4be9a36",
          "message": "Merge pull request #1553 from yamadashy/renovate/anthropics-claude-code-action-1.x\n\nchore(deps): update anthropics/claude-code-action action to v1.0.111",
          "timestamp": "2026-05-09T21:19:02+09:00",
          "tree_id": "d8d6c62ed671c19bd0aa896bf82fa4066c2a571f",
          "url": "https://github.com/yamadashy/repomix/commit/d443d16b72a71788b2b030eb484270fae4be9a36"
        },
        "date": 1778329561305,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "Repomix Pack (macOS)",
            "value": 1066,
            "range": "±230",
            "unit": "ms",
            "extra": "Median of 30 runs\nQ1: 935ms, Q3: 1165ms\nAll times: 862, 872, 880, 888, 906, 918, 932, 935, 941, 955, 978, 1017, 1041, 1043, 1044, 1066, 1097, 1099, 1103, 1105, 1135, 1154, 1165, 1197, 1218, 1219, 1227, 1252, 1264, 1373ms"
          },
          {
            "name": "Repomix Pack (Linux)",
            "value": 1471,
            "range": "±24",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 1465ms, Q3: 1489ms\nAll times: 1438, 1439, 1453, 1455, 1457, 1465, 1465, 1467, 1468, 1469, 1471, 1478, 1478, 1483, 1489, 1489, 1499, 1501, 1522, 1523ms"
          },
          {
            "name": "Repomix Pack (Windows)",
            "value": 1769,
            "range": "±31",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 1756ms, Q3: 1787ms\nAll times: 1729, 1744, 1745, 1747, 1751, 1756, 1759, 1762, 1762, 1767, 1769, 1772, 1773, 1781, 1784, 1787, 1794, 1800, 1813, 1841ms"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "koukun0120@gmail.com",
            "name": "Kazuki Yamada",
            "username": "yamadashy"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "60c1721d043bdffe7c2ec68dacb098290e66098a",
          "message": "Merge pull request #1555 from yamadashy/renovate/github-codeql-action-4.x\n\nchore(deps): update github/codeql-action action to v4.35.3",
          "timestamp": "2026-05-09T21:19:50+09:00",
          "tree_id": "d51b9aaf8101e55ac9cc6f7372fc4261a6f2e116",
          "url": "https://github.com/yamadashy/repomix/commit/60c1721d043bdffe7c2ec68dacb098290e66098a"
        },
        "date": 1778329744507,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "Repomix Pack (macOS)",
            "value": 872,
            "range": "±92",
            "unit": "ms",
            "extra": "Median of 30 runs\nQ1: 852ms, Q3: 944ms\nAll times: 818, 823, 829, 844, 845, 845, 851, 852, 852, 854, 859, 862, 863, 863, 870, 872, 876, 879, 880, 880, 912, 923, 944, 952, 972, 975, 976, 1015, 1042, 1137ms"
          },
          {
            "name": "Repomix Pack (Linux)",
            "value": 1453,
            "range": "±37",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 1444ms, Q3: 1481ms\nAll times: 1404, 1408, 1438, 1439, 1442, 1444, 1447, 1447, 1449, 1450, 1453, 1464, 1465, 1466, 1470, 1481, 1497, 1502, 1516, 1525ms"
          },
          {
            "name": "Repomix Pack (Windows)",
            "value": 1715,
            "range": "±37",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 1693ms, Q3: 1730ms\nAll times: 1663, 1679, 1684, 1686, 1688, 1693, 1703, 1706, 1707, 1708, 1715, 1716, 1718, 1720, 1722, 1730, 1740, 1817, 1900, 2237ms"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "koukun0120@gmail.com",
            "name": "Kazuki Yamada",
            "username": "yamadashy"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "daa7ff3e2b5dc92c5e52781982689ad73f1e8d36",
          "message": "Merge pull request #1558 from yamadashy/chore/renovate-group-github-actions\n\nchore(renovate): Group GitHub Actions, Dockerfile, and Nix updates",
          "timestamp": "2026-05-10T01:02:30+09:00",
          "tree_id": "0500dfca24e09dcac988d9f24bcb2dbf49f1c6e4",
          "url": "https://github.com/yamadashy/repomix/commit/daa7ff3e2b5dc92c5e52781982689ad73f1e8d36"
        },
        "date": 1778342653154,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "Repomix Pack (macOS)",
            "value": 994,
            "range": "±107",
            "unit": "ms",
            "extra": "Median of 30 runs\nQ1: 955ms, Q3: 1062ms\nAll times: 869, 886, 887, 906, 906, 936, 948, 955, 956, 959, 971, 972, 974, 992, 992, 994, 1000, 1004, 1008, 1035, 1043, 1044, 1062, 1094, 1112, 1130, 1198, 1200, 1224, 1461ms"
          },
          {
            "name": "Repomix Pack (Linux)",
            "value": 1304,
            "range": "±18",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 1297ms, Q3: 1315ms\nAll times: 1268, 1279, 1286, 1289, 1291, 1297, 1300, 1301, 1302, 1303, 1304, 1305, 1309, 1312, 1314, 1315, 1320, 1321, 1322, 1335ms"
          },
          {
            "name": "Repomix Pack (Windows)",
            "value": 1365,
            "range": "±39",
            "unit": "ms",
            "extra": "Median of 19 runs\nQ1: 1357ms, Q3: 1396ms\nAll times: 1334, 1344, 1354, 1355, 1357, 1357, 1358, 1362, 1365, 1365, 1369, 1376, 1384, 1386, 1396, 1396, 1418, 1427, 1433ms"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "koukun0120@gmail.com",
            "name": "Kazuki Yamada",
            "username": "yamadashy"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "1eb0358548572e3402ec3b22e0fe6d4f288dfcbd",
          "message": "Merge pull request #1549 from yamadashy/dependabot/npm_and_yarn/npm_and_yarn-789b1e4b46\n\nchore(deps): Bump the npm_and_yarn group across 3 directories with 3 updates",
          "timestamp": "2026-05-10T14:47:18+09:00",
          "tree_id": "5528b80f8770993279dd465b717ca73bb43204d5",
          "url": "https://github.com/yamadashy/repomix/commit/1eb0358548572e3402ec3b22e0fe6d4f288dfcbd"
        },
        "date": 1778392176110,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "Repomix Pack (macOS)",
            "value": 996,
            "range": "±166",
            "unit": "ms",
            "extra": "Median of 30 runs\nQ1: 887ms, Q3: 1053ms\nAll times: 827, 844, 848, 857, 864, 870, 882, 887, 903, 907, 909, 915, 918, 936, 937, 996, 999, 1001, 1023, 1045, 1045, 1050, 1053, 1059, 1071, 1073, 1129, 1136, 1140, 1155ms"
          },
          {
            "name": "Repomix Pack (Linux)",
            "value": 1381,
            "range": "±41",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 1358ms, Q3: 1399ms\nAll times: 1336, 1345, 1346, 1357, 1358, 1358, 1360, 1361, 1362, 1368, 1381, 1382, 1384, 1390, 1395, 1399, 1405, 1405, 1412, 1476ms"
          },
          {
            "name": "Repomix Pack (Windows)",
            "value": 1343,
            "range": "±360",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 1329ms, Q3: 1689ms\nAll times: 1321, 1324, 1327, 1328, 1328, 1329, 1331, 1332, 1338, 1339, 1343, 1350, 1364, 1364, 1435, 1689, 1696, 1719, 1735, 1742ms"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "koukun0120@gmail.com",
            "name": "Kazuki Yamada",
            "username": "yamadashy"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "fd82811b4e6b952259a784250a936a8f5060ce6d",
          "message": "Merge pull request #1561 from yamadashy/dependabot/npm_and_yarn/npm_and_yarn-f124fd438d\n\nchore(deps): Bump the npm_and_yarn group across 3 directories with 3 updates",
          "timestamp": "2026-05-10T15:02:24+09:00",
          "tree_id": "4ed88fcac5774f916ff2b7806f9f7427dcbb5758",
          "url": "https://github.com/yamadashy/repomix/commit/fd82811b4e6b952259a784250a936a8f5060ce6d"
        },
        "date": 1778393139424,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "Repomix Pack (macOS)",
            "value": 1203,
            "range": "±128",
            "unit": "ms",
            "extra": "Median of 30 runs\nQ1: 1115ms, Q3: 1243ms\nAll times: 908, 911, 936, 1038, 1056, 1078, 1084, 1115, 1129, 1143, 1157, 1165, 1168, 1174, 1185, 1203, 1213, 1213, 1235, 1239, 1240, 1241, 1243, 1288, 1289, 1309, 1321, 1382, 1400, 1473ms"
          },
          {
            "name": "Repomix Pack (Linux)",
            "value": 1432,
            "range": "±36",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 1408ms, Q3: 1444ms\nAll times: 1387, 1394, 1402, 1404, 1407, 1408, 1409, 1413, 1414, 1420, 1432, 1434, 1434, 1437, 1442, 1444, 1446, 1447, 1448, 1470ms"
          },
          {
            "name": "Repomix Pack (Windows)",
            "value": 1855,
            "range": "±33",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 1835ms, Q3: 1868ms\nAll times: 1820, 1825, 1827, 1831, 1833, 1835, 1842, 1849, 1850, 1853, 1855, 1855, 1855, 1856, 1856, 1868, 1875, 1878, 1889, 1903ms"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "koukun0120@gmail.com",
            "name": "Kazuki Yamada",
            "username": "yamadashy"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "c58db40761f4f754970f2e32e11218142e2219aa",
          "message": "Merge pull request #1564 from yamadashy/feat/agent-carnet-skill\n\nchore(skills): Add agent-carnet skill for repository-local notebook",
          "timestamp": "2026-05-10T23:01:30+09:00",
          "tree_id": "d7904ca620ac83abd0ee3a2cba1d4b2bd4bd736a",
          "url": "https://github.com/yamadashy/repomix/commit/c58db40761f4f754970f2e32e11218142e2219aa"
        },
        "date": 1778421804734,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "Repomix Pack (macOS)",
            "value": 825,
            "range": "±95",
            "unit": "ms",
            "extra": "Median of 30 runs\nQ1: 815ms, Q3: 910ms\nAll times: 788, 788, 791, 804, 806, 807, 811, 815, 816, 816, 821, 822, 823, 823, 823, 825, 830, 830, 844, 848, 892, 904, 910, 918, 924, 924, 935, 943, 982, 1030ms"
          },
          {
            "name": "Repomix Pack (Linux)",
            "value": 1424,
            "range": "±36",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 1410ms, Q3: 1446ms\nAll times: 1384, 1387, 1391, 1402, 1404, 1410, 1415, 1417, 1418, 1422, 1424, 1427, 1427, 1437, 1439, 1446, 1462, 1470, 1477, 1488ms"
          },
          {
            "name": "Repomix Pack (Windows)",
            "value": 1712,
            "range": "±23",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 1702ms, Q3: 1725ms\nAll times: 1682, 1694, 1696, 1701, 1702, 1702, 1702, 1706, 1707, 1707, 1712, 1713, 1713, 1715, 1720, 1725, 1727, 1728, 1730, 1757ms"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "koukun0120@gmail.com",
            "name": "Kazuki Yamada",
            "username": "yamadashy"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "e27d8be1c4cb8cab511070724cb7f030a84e1fe2",
          "message": "Merge pull request #1565 from yamadashy/chore/remove-agent-memory-skill\n\nchore(skills): Remove agent-memory skill in favor of agent-carnet",
          "timestamp": "2026-05-10T23:13:25+09:00",
          "tree_id": "3127d54a54fa0cc20c2cb0cea6dcef6c29f97d4d",
          "url": "https://github.com/yamadashy/repomix/commit/e27d8be1c4cb8cab511070724cb7f030a84e1fe2"
        },
        "date": 1778422514269,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "Repomix Pack (macOS)",
            "value": 1013,
            "range": "±239",
            "unit": "ms",
            "extra": "Median of 30 runs\nQ1: 885ms, Q3: 1124ms\nAll times: 821, 833, 840, 846, 858, 861, 876, 885, 892, 927, 928, 935, 942, 947, 968, 1013, 1026, 1044, 1045, 1080, 1102, 1114, 1124, 1130, 1148, 1152, 1170, 1193, 1419, 1708ms"
          },
          {
            "name": "Repomix Pack (Linux)",
            "value": 1069,
            "range": "±19",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 1059ms, Q3: 1078ms\nAll times: 1052, 1054, 1054, 1054, 1058, 1059, 1059, 1063, 1066, 1067, 1069, 1070, 1070, 1073, 1075, 1078, 1089, 1097, 1107, 1131ms"
          },
          {
            "name": "Repomix Pack (Windows)",
            "value": 1718,
            "range": "±51",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 1688ms, Q3: 1739ms\nAll times: 1670, 1680, 1681, 1682, 1687, 1688, 1715, 1716, 1716, 1716, 1718, 1720, 1724, 1726, 1735, 1739, 1742, 1743, 1751, 1755ms"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "koukun0120@gmail.com",
            "name": "Kazuki Yamada",
            "username": "yamadashy"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "a30ed5d385015dd410e43b610b178cb22063d6a1",
          "message": "Merge pull request #1562 from yamadashy/perf/token-count-cache\n\nperf(core): Add content-addressed token-count disk cache",
          "timestamp": "2026-05-16T16:13:23+09:00",
          "tree_id": "cd3761c297f4181a09816ae9bc8ef99e172fdb1a",
          "url": "https://github.com/yamadashy/repomix/commit/a30ed5d385015dd410e43b610b178cb22063d6a1"
        },
        "date": 1778915762528,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "Repomix Pack (macOS)",
            "value": 731,
            "range": "±97",
            "unit": "ms",
            "extra": "Median of 30 runs\nQ1: 679ms, Q3: 776ms\nAll times: 569, 591, 597, 638, 662, 675, 677, 679, 680, 690, 697, 702, 712, 715, 725, 731, 735, 736, 737, 739, 753, 767, 776, 784, 785, 794, 795, 803, 829, 937ms"
          },
          {
            "name": "Repomix Pack (Linux)",
            "value": 763,
            "range": "±76",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 747ms, Q3: 823ms\nAll times: 735, 737, 740, 742, 746, 747, 749, 750, 753, 759, 763, 764, 772, 779, 785, 823, 834, 841, 842, 881ms"
          },
          {
            "name": "Repomix Pack (Windows)",
            "value": 1490,
            "range": "±56",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 1462ms, Q3: 1518ms\nAll times: 1190, 1198, 1218, 1236, 1429, 1462, 1473, 1480, 1488, 1488, 1490, 1495, 1500, 1503, 1510, 1518, 1524, 1542, 1561, 1569ms"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "koukun0120@gmail.com",
            "name": "Kazuki Yamada",
            "username": "yamadashy"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "4f878797ff3bb2bf44b5397f7bc0f4d4166f0493",
          "message": "Merge pull request #1569 from yamadashy/renovate/github-actions-non-major-dependencies\n\nchore(deps): update github-actions non-major dependencies",
          "timestamp": "2026-05-16T16:15:49+09:00",
          "tree_id": "59dea42996668e35b2f8ecc44dc5093963eacd6e",
          "url": "https://github.com/yamadashy/repomix/commit/4f878797ff3bb2bf44b5397f7bc0f4d4166f0493"
        },
        "date": 1778916323264,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "Repomix Pack (macOS)",
            "value": 649,
            "range": "±98",
            "unit": "ms",
            "extra": "Median of 30 runs\nQ1: 621ms, Q3: 719ms\nAll times: 593, 594, 600, 603, 607, 616, 619, 621, 621, 622, 630, 631, 636, 639, 648, 649, 660, 672, 680, 688, 691, 701, 719, 727, 735, 743, 749, 772, 783, 826ms"
          },
          {
            "name": "Repomix Pack (Linux)",
            "value": 966,
            "range": "±64",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 949ms, Q3: 1013ms\nAll times: 935, 942, 942, 946, 948, 949, 952, 954, 960, 962, 966, 967, 968, 971, 991, 1013, 1072, 1102, 1121, 1123ms"
          },
          {
            "name": "Repomix Pack (Windows)",
            "value": 1364,
            "range": "±33",
            "unit": "ms",
            "extra": "Median of 18 runs\nQ1: 1355ms, Q3: 1388ms\nAll times: 1325, 1338, 1344, 1351, 1355, 1358, 1359, 1359, 1362, 1364, 1367, 1372, 1375, 1388, 1389, 1402, 1416, 1512ms"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "koukun0120@gmail.com",
            "name": "Kazuki Yamada",
            "username": "yamadashy"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "5ccdffe13310cdd43fc1cb25cb717e14296ae03c",
          "message": "Merge pull request #1574 from yamadashy/renovate/major-github-actions-major-dependencies\n\nchore(deps): update github-actions major dependencies (major)",
          "timestamp": "2026-05-16T16:58:12+09:00",
          "tree_id": "8be287708689dda3f60e741d4f406bc2ef5a7f3b",
          "url": "https://github.com/yamadashy/repomix/commit/5ccdffe13310cdd43fc1cb25cb717e14296ae03c"
        },
        "date": 1778918419113,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "Repomix Pack (macOS)",
            "value": 603,
            "range": "±78",
            "unit": "ms",
            "extra": "Median of 30 runs\nQ1: 561ms, Q3: 639ms\nAll times: 539, 542, 547, 555, 557, 558, 559, 561, 573, 575, 587, 587, 588, 588, 589, 603, 605, 610, 611, 621, 631, 637, 639, 639, 640, 643, 648, 696, 696, 758ms"
          },
          {
            "name": "Repomix Pack (Linux)",
            "value": 993,
            "range": "±34",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 974ms, Q3: 1008ms\nAll times: 960, 960, 964, 968, 969, 974, 974, 987, 989, 991, 993, 995, 998, 1000, 1006, 1008, 1009, 1014, 1033, 1043ms"
          },
          {
            "name": "Repomix Pack (Windows)",
            "value": 1277,
            "range": "±92",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 1225ms, Q3: 1317ms\nAll times: 1179, 1188, 1188, 1191, 1215, 1225, 1227, 1239, 1239, 1244, 1277, 1284, 1293, 1297, 1302, 1317, 1321, 1362, 1397, 1445ms"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "koukun0120@gmail.com",
            "name": "Kazuki Yamada",
            "username": "yamadashy"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "dc14555d7f4e24c920b1df3a456a8e9f5d607320",
          "message": "Merge pull request #1575 from yamadashy/test/auto-perf-regression-guard\n\ntest(core): Add regression-guard specs against auto-perf-tuning silent breakages",
          "timestamp": "2026-05-16T18:14:13+09:00",
          "tree_id": "09d215cfa38e00f25452cad23e714a3a6a71ef5d",
          "url": "https://github.com/yamadashy/repomix/commit/dc14555d7f4e24c920b1df3a456a8e9f5d607320"
        },
        "date": 1778922974372,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "Repomix Pack (macOS)",
            "value": 634,
            "range": "±114",
            "unit": "ms",
            "extra": "Median of 30 runs\nQ1: 582ms, Q3: 696ms\nAll times: 570, 576, 577, 578, 579, 579, 580, 582, 583, 596, 600, 605, 613, 629, 633, 634, 657, 664, 669, 680, 681, 692, 696, 697, 699, 707, 714, 791, 796, 819ms"
          },
          {
            "name": "Repomix Pack (Linux)",
            "value": 935,
            "range": "±23",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 927ms, Q3: 950ms\nAll times: 912, 919, 922, 924, 927, 927, 931, 932, 935, 935, 935, 937, 937, 942, 946, 950, 952, 962, 968, 978ms"
          },
          {
            "name": "Repomix Pack (Windows)",
            "value": 1284,
            "range": "±63",
            "unit": "ms",
            "extra": "Median of 19 runs\nQ1: 1265ms, Q3: 1328ms\nAll times: 1253, 1262, 1263, 1264, 1265, 1274, 1275, 1283, 1283, 1284, 1287, 1311, 1316, 1328, 1328, 1329, 1330, 1337, 1340ms"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "koukun0120@gmail.com",
            "name": "Kazuki Yamada",
            "username": "yamadashy"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "dd0c7bf5d9ecc5bfafbee410ed6da5f317e5a73a",
          "message": "Merge pull request #1580 from yamadashy/perf/metrics-cache-aware-prewarm\n\nperf(metrics): Skip the eager metrics warm-up when this repo's cache is already populated",
          "timestamp": "2026-05-21T20:59:29+09:00",
          "tree_id": "5c4f444db859261eca52fd612e9167a42332fe49",
          "url": "https://github.com/yamadashy/repomix/commit/dd0c7bf5d9ecc5bfafbee410ed6da5f317e5a73a"
        },
        "date": 1779364927769,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "Repomix Pack (macOS)",
            "value": 513,
            "range": "±98",
            "unit": "ms",
            "extra": "Median of 30 runs\nQ1: 463ms, Q3: 561ms\nAll times: 420, 428, 429, 431, 433, 452, 455, 463, 470, 471, 477, 484, 492, 494, 496, 513, 515, 533, 534, 535, 537, 543, 561, 572, 599, 606, 618, 622, 643, 711ms"
          },
          {
            "name": "Repomix Pack (Linux)",
            "value": 863,
            "range": "±65",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 833ms, Q3: 898ms\nAll times: 798, 799, 821, 828, 832, 833, 839, 852, 857, 857, 863, 874, 879, 881, 888, 898, 900, 925, 931, 955ms"
          },
          {
            "name": "Repomix Pack (Windows)",
            "value": 1145,
            "range": "±154",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 1120ms, Q3: 1274ms\nAll times: 1096, 1098, 1100, 1105, 1105, 1120, 1122, 1123, 1126, 1127, 1145, 1148, 1250, 1261, 1266, 1274, 1277, 1282, 1289, 1309ms"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "koukun0120@gmail.com",
            "name": "Kazuki Yamada",
            "username": "yamadashy"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "eb945d90ba4e6c2a746bcc58ce6fa8c16329eb6c",
          "message": "Merge pull request #1582 from yamadashy/dependabot/npm_and_yarn/npm_and_yarn-facd415ad3\n\nchore(deps): Bump the npm_and_yarn group across 2 directories with 1 update",
          "timestamp": "2026-05-21T21:00:27+09:00",
          "tree_id": "3dbf7fba369089f94a4624202c55814bdae1446a",
          "url": "https://github.com/yamadashy/repomix/commit/eb945d90ba4e6c2a746bcc58ce6fa8c16329eb6c"
        },
        "date": 1779365043508,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "Repomix Pack (macOS)",
            "value": 765,
            "range": "±111",
            "unit": "ms",
            "extra": "Median of 30 runs\nQ1: 705ms, Q3: 816ms\nAll times: 598, 614, 630, 650, 672, 692, 699, 705, 726, 730, 730, 755, 756, 757, 762, 765, 778, 786, 788, 792, 796, 815, 816, 832, 833, 837, 871, 880, 911, 976ms"
          },
          {
            "name": "Repomix Pack (Linux)",
            "value": 768,
            "range": "±31",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 759ms, Q3: 790ms\nAll times: 734, 748, 751, 753, 757, 759, 761, 764, 765, 767, 768, 768, 781, 788, 790, 790, 802, 859, 864, 970ms"
          },
          {
            "name": "Repomix Pack (Windows)",
            "value": 1068,
            "range": "±95",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 1034ms, Q3: 1129ms\nAll times: 1016, 1019, 1022, 1026, 1028, 1034, 1045, 1050, 1054, 1068, 1068, 1071, 1080, 1107, 1110, 1129, 1159, 1170, 1254, 2832ms"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "koukun0120@gmail.com",
            "name": "Kazuki Yamada",
            "username": "yamadashy"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "746d0fd1cbee09affe6d65e6e9f9d27e04024c9f",
          "message": "Merge pull request #1584 from yamadashy/ci/website-client-docs-build\n\nci(website): Add docs:build step to website client job",
          "timestamp": "2026-05-22T00:10:31+09:00",
          "tree_id": "8c1df9ec6fe24da6209771bc0fe2b7ed0979edcf",
          "url": "https://github.com/yamadashy/repomix/commit/746d0fd1cbee09affe6d65e6e9f9d27e04024c9f"
        },
        "date": 1779376445049,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "Repomix Pack (macOS)",
            "value": 454,
            "range": "±34",
            "unit": "ms",
            "extra": "Median of 30 runs\nQ1: 439ms, Q3: 473ms\nAll times: 420, 421, 425, 428, 431, 438, 439, 439, 441, 442, 444, 444, 446, 449, 449, 454, 456, 457, 458, 462, 465, 471, 473, 476, 483, 488, 497, 510, 511, 549ms"
          },
          {
            "name": "Repomix Pack (Linux)",
            "value": 768,
            "range": "±18",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 762ms, Q3: 780ms\nAll times: 753, 755, 758, 759, 761, 762, 762, 762, 765, 765, 768, 768, 770, 778, 780, 780, 781, 782, 782, 786ms"
          },
          {
            "name": "Repomix Pack (Windows)",
            "value": 982,
            "range": "±23",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 971ms, Q3: 994ms\nAll times: 956, 963, 963, 966, 970, 971, 975, 975, 976, 978, 982, 983, 987, 991, 992, 994, 999, 1011, 1016, 1055ms"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "koukun0120@gmail.com",
            "name": "Kazuki Yamada",
            "username": "yamadashy"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "b13dd00db53baf195bd929fa483ead4ecb60bc3d",
          "message": "Merge pull request #1591 from yamadashy/renovate/github-actions-non-major-dependencies\n\nchore(deps): update github-actions non-major dependencies",
          "timestamp": "2026-05-24T15:29:02+09:00",
          "tree_id": "d6b974a4aefc33ddfb340c5eb950cdf2f159f0eb",
          "url": "https://github.com/yamadashy/repomix/commit/b13dd00db53baf195bd929fa483ead4ecb60bc3d"
        },
        "date": 1779604268653,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "Repomix Pack (macOS)",
            "value": 443,
            "range": "±24",
            "unit": "ms",
            "extra": "Median of 30 runs\nQ1: 433ms, Q3: 457ms\nAll times: 411, 413, 417, 421, 425, 429, 432, 433, 437, 437, 439, 439, 440, 441, 442, 443, 444, 444, 452, 452, 456, 456, 457, 463, 464, 469, 488, 489, 518, 548ms"
          },
          {
            "name": "Repomix Pack (Linux)",
            "value": 734,
            "range": "±12",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 729ms, Q3: 741ms\nAll times: 717, 718, 726, 727, 729, 729, 730, 731, 731, 733, 734, 734, 734, 734, 738, 741, 742, 744, 751, 755ms"
          },
          {
            "name": "Repomix Pack (Windows)",
            "value": 1274,
            "range": "±184",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 1146ms, Q3: 1330ms\nAll times: 1128, 1131, 1133, 1144, 1144, 1146, 1149, 1150, 1158, 1230, 1274, 1278, 1280, 1290, 1311, 1330, 1332, 1336, 1339, 1353ms"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "koukun0120@gmail.com",
            "name": "Kazuki Yamada",
            "username": "yamadashy"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "997e49040b75baa2303d5072e27801ae50552680",
          "message": "Merge pull request #1593 from yamadashy/renovate/scripts-non-major-dependencies\n\nchore(deps): update dependency @types/node to ^24.12.4",
          "timestamp": "2026-05-24T15:29:41+09:00",
          "tree_id": "35a072f24cca4baea0e1de4e8019baec926e150a",
          "url": "https://github.com/yamadashy/repomix/commit/997e49040b75baa2303d5072e27801ae50552680"
        },
        "date": 1779604441792,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "Repomix Pack (macOS)",
            "value": 470,
            "range": "±67",
            "unit": "ms",
            "extra": "Median of 30 runs\nQ1: 453ms, Q3: 520ms\nAll times: 441, 445, 445, 447, 449, 450, 450, 453, 455, 456, 457, 460, 461, 463, 464, 470, 478, 483, 491, 492, 494, 506, 520, 534, 537, 545, 561, 561, 573, 625ms"
          },
          {
            "name": "Repomix Pack (Linux)",
            "value": 603,
            "range": "±18",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 592ms, Q3: 610ms\nAll times: 583, 586, 587, 590, 590, 592, 594, 594, 597, 597, 603, 603, 605, 606, 606, 610, 628, 685, 718, 770ms"
          },
          {
            "name": "Repomix Pack (Windows)",
            "value": 1207,
            "range": "±36",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 1187ms, Q3: 1223ms\nAll times: 1048, 1067, 1112, 1151, 1163, 1187, 1187, 1193, 1203, 1204, 1207, 1209, 1217, 1219, 1220, 1223, 1232, 1234, 1245, 1255ms"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "koukun0120@gmail.com",
            "name": "Kazuki Yamada",
            "username": "yamadashy"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "32531c5c8995d5bc0b0907c8ffffcc6c98116fe9",
          "message": "Merge pull request #1594 from yamadashy/renovate/root-non-major-dependencies\n\nchore(deps): update root non-major dependencies",
          "timestamp": "2026-05-24T15:56:00+09:00",
          "tree_id": "5b363d66057d28b933afe0aaec5162dbb936f06a",
          "url": "https://github.com/yamadashy/repomix/commit/32531c5c8995d5bc0b0907c8ffffcc6c98116fe9"
        },
        "date": 1779605872507,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "Repomix Pack (macOS)",
            "value": 457,
            "range": "±59",
            "unit": "ms",
            "extra": "Median of 30 runs\nQ1: 444ms, Q3: 503ms\nAll times: 433, 434, 438, 439, 441, 443, 443, 444, 444, 444, 444, 447, 448, 450, 454, 457, 458, 471, 472, 477, 479, 484, 503, 506, 512, 591, 607, 608, 659, 702ms"
          },
          {
            "name": "Repomix Pack (Linux)",
            "value": 805,
            "range": "±57",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 775ms, Q3: 832ms\nAll times: 749, 758, 770, 771, 771, 775, 790, 792, 796, 803, 805, 811, 812, 812, 819, 832, 861, 892, 910, 911ms"
          },
          {
            "name": "Repomix Pack (Windows)",
            "value": 1051,
            "range": "±21",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 1039ms, Q3: 1060ms\nAll times: 1030, 1034, 1035, 1036, 1039, 1039, 1040, 1046, 1046, 1050, 1051, 1053, 1055, 1056, 1057, 1060, 1063, 1065, 1068, 1083ms"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "koukun0120@gmail.com",
            "name": "Kazuki Yamada",
            "username": "yamadashy"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "d4c73dc3c82d06fd52d58568a1a8aa480fc526f7",
          "message": "Merge pull request #1595 from yamadashy/dependabot/npm_and_yarn/npm_and_yarn-9ddfda7c4f\n\nchore(deps): Bump the npm_and_yarn group across 2 directories with 1 update",
          "timestamp": "2026-05-24T16:01:22+09:00",
          "tree_id": "bb4c1ec12413fe839ce2f0d441de65c5c125ef5f",
          "url": "https://github.com/yamadashy/repomix/commit/d4c73dc3c82d06fd52d58568a1a8aa480fc526f7"
        },
        "date": 1779606183654,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "Repomix Pack (macOS)",
            "value": 560,
            "range": "±121",
            "unit": "ms",
            "extra": "Median of 30 runs\nQ1: 507ms, Q3: 628ms\nAll times: 455, 474, 478, 486, 488, 494, 497, 507, 512, 515, 515, 516, 530, 545, 551, 560, 565, 576, 588, 596, 599, 602, 628, 633, 649, 672, 677, 697, 713, 810ms"
          },
          {
            "name": "Repomix Pack (Linux)",
            "value": 788,
            "range": "±22",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 780ms, Q3: 802ms\nAll times: 772, 772, 774, 774, 775, 780, 780, 782, 783, 783, 788, 788, 790, 790, 791, 802, 803, 803, 828, 833ms"
          },
          {
            "name": "Repomix Pack (Windows)",
            "value": 1136,
            "range": "±174",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 1117ms, Q3: 1291ms\nAll times: 1106, 1110, 1112, 1112, 1114, 1117, 1118, 1129, 1130, 1131, 1136, 1139, 1154, 1163, 1174, 1291, 1299, 1311, 1335, 1356ms"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "koukun0120@gmail.com",
            "name": "Kazuki Yamada",
            "username": "yamadashy"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "e0924b6430c8baca2eabb477408a4b2a7500b49b",
          "message": "Merge pull request #1597 from yamadashy/chore/skills-reorganize\n\nchore(skills): Reorganize skill directories",
          "timestamp": "2026-05-24T21:52:22+09:00",
          "tree_id": "30698f5c5cde48e6e84af28cdcb2fc439f6c48d9",
          "url": "https://github.com/yamadashy/repomix/commit/e0924b6430c8baca2eabb477408a4b2a7500b49b"
        },
        "date": 1779627248268,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "Repomix Pack (macOS)",
            "value": 466,
            "range": "±26",
            "unit": "ms",
            "extra": "Median of 30 runs\nQ1: 448ms, Q3: 474ms\nAll times: 435, 437, 438, 439, 443, 446, 448, 448, 449, 451, 453, 456, 457, 457, 464, 466, 468, 470, 470, 472, 473, 473, 474, 477, 477, 479, 479, 481, 501, 517ms"
          },
          {
            "name": "Repomix Pack (Linux)",
            "value": 778,
            "range": "±23",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 767ms, Q3: 790ms\nAll times: 751, 753, 759, 762, 764, 767, 772, 772, 774, 777, 778, 779, 784, 786, 790, 790, 794, 797, 811, 817ms"
          },
          {
            "name": "Repomix Pack (Windows)",
            "value": 588,
            "range": "±16",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 580ms, Q3: 596ms\nAll times: 574, 575, 575, 580, 580, 580, 582, 586, 587, 587, 588, 588, 589, 589, 592, 596, 596, 603, 604, 610ms"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "koukun0120@gmail.com",
            "name": "Kazuki Yamada",
            "username": "yamadashy"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "132f1b87d25f43d277a2cfd178f221a1f6190be2",
          "message": "Merge pull request #1598 from yamadashy/fix/issue-triage-prompt-injection\n\nchore(ci): harden issue triage workflow with least-privilege split",
          "timestamp": "2026-05-24T22:59:55+09:00",
          "tree_id": "adeca105d532dbb3b400a85779e37cc3bb102bec",
          "url": "https://github.com/yamadashy/repomix/commit/132f1b87d25f43d277a2cfd178f221a1f6190be2"
        },
        "date": 1779631275348,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "Repomix Pack (macOS)",
            "value": 502,
            "range": "±52",
            "unit": "ms",
            "extra": "Median of 30 runs\nQ1: 483ms, Q3: 535ms\nAll times: 449, 459, 465, 467, 469, 469, 472, 483, 483, 484, 486, 488, 491, 492, 496, 502, 504, 510, 518, 521, 524, 529, 535, 540, 547, 551, 553, 577, 621, 807ms"
          },
          {
            "name": "Repomix Pack (Linux)",
            "value": 782,
            "range": "±34",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 766ms, Q3: 800ms\nAll times: 757, 758, 761, 763, 766, 766, 769, 770, 772, 779, 782, 784, 793, 794, 794, 800, 818, 853, 854, 885ms"
          },
          {
            "name": "Repomix Pack (Windows)",
            "value": 594,
            "range": "±15",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 590ms, Q3: 605ms\nAll times: 580, 580, 582, 586, 586, 590, 592, 593, 593, 594, 594, 594, 594, 602, 604, 605, 609, 610, 615, 622ms"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "koukun0120@gmail.com",
            "name": "Kazuki Yamada",
            "username": "yamadashy"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "18b1d610789b6ead4a50c8c45782df1063155506",
          "message": "Merge pull request #1600 from yamadashy/chore/harden-issue-similar-workflow\n\nchore(ci): harden similar-issues workflow with least-privilege split",
          "timestamp": "2026-05-26T00:00:46+09:00",
          "tree_id": "973387fc5fc091be75694be181458d79595ff6aa",
          "url": "https://github.com/yamadashy/repomix/commit/18b1d610789b6ead4a50c8c45782df1063155506"
        },
        "date": 1779721347311,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "Repomix Pack (macOS)",
            "value": 611,
            "range": "±152",
            "unit": "ms",
            "extra": "Median of 30 runs\nQ1: 525ms, Q3: 677ms\nAll times: 478, 481, 488, 496, 499, 501, 520, 525, 532, 534, 536, 541, 568, 568, 572, 611, 623, 626, 654, 657, 671, 674, 677, 690, 692, 725, 800, 851, 904, 907ms"
          },
          {
            "name": "Repomix Pack (Linux)",
            "value": 824,
            "range": "±45",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 814ms, Q3: 859ms\nAll times: 802, 804, 808, 813, 814, 814, 815, 816, 820, 821, 824, 826, 836, 838, 844, 859, 912, 945, 984, 987ms"
          },
          {
            "name": "Repomix Pack (Windows)",
            "value": 1093,
            "range": "±44",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 1074ms, Q3: 1118ms\nAll times: 1061, 1062, 1062, 1067, 1068, 1074, 1074, 1084, 1086, 1090, 1093, 1098, 1104, 1105, 1105, 1118, 1120, 1120, 1125, 1139ms"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "koukun0120@gmail.com",
            "name": "Kazuki Yamada",
            "username": "yamadashy"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "094a635b030e556f69afd74432f7892dbba3824c",
          "message": "Merge pull request #1601 from yamadashy/chore/explorer-description\n\nchore(skills): Sharpen repomix-explorer description",
          "timestamp": "2026-05-26T00:30:55+09:00",
          "tree_id": "e82b0c850042b780859aa9443932a14fa2b43ddf",
          "url": "https://github.com/yamadashy/repomix/commit/094a635b030e556f69afd74432f7892dbba3824c"
        },
        "date": 1779723203882,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "Repomix Pack (macOS)",
            "value": 439,
            "range": "±12",
            "unit": "ms",
            "extra": "Median of 30 runs\nQ1: 432ms, Q3: 444ms\nAll times: 409, 410, 413, 414, 420, 427, 431, 432, 433, 434, 435, 435, 436, 436, 437, 439, 440, 441, 441, 442, 442, 443, 444, 460, 461, 462, 476, 485, 490, 530ms"
          },
          {
            "name": "Repomix Pack (Linux)",
            "value": 735,
            "range": "±14",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 727ms, Q3: 741ms\nAll times: 718, 719, 722, 723, 726, 727, 731, 732, 733, 734, 735, 736, 736, 736, 738, 741, 747, 753, 757, 764ms"
          },
          {
            "name": "Repomix Pack (Windows)",
            "value": 1084,
            "range": "±26",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 1073ms, Q3: 1099ms\nAll times: 1062, 1064, 1065, 1068, 1068, 1073, 1077, 1082, 1082, 1083, 1084, 1088, 1091, 1093, 1097, 1099, 1110, 1112, 1114, 1132ms"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "koukun0120@gmail.com",
            "name": "Kazuki Yamada",
            "username": "yamadashy"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "4f4300a70873906459efa3d10a98b56439fa2e6f",
          "message": "Merge commit from fork\n\nfix(security): prevent argument injection via remote branch ref",
          "timestamp": "2026-05-27T00:38:39+09:00",
          "tree_id": "378dea55f1c9e4c1e110f2b45067fd49e4ac8a48",
          "url": "https://github.com/yamadashy/repomix/commit/4f4300a70873906459efa3d10a98b56439fa2e6f"
        },
        "date": 1779810060367,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "Repomix Pack (macOS)",
            "value": 887,
            "range": "±98",
            "unit": "ms",
            "extra": "Median of 30 runs\nQ1: 845ms, Q3: 943ms\nAll times: 770, 779, 802, 822, 824, 830, 841, 845, 848, 849, 866, 867, 869, 873, 874, 887, 888, 915, 922, 930, 933, 940, 943, 952, 971, 988, 1034, 1121, 1149, 1570ms"
          },
          {
            "name": "Repomix Pack (Linux)",
            "value": 740,
            "range": "±21",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 735ms, Q3: 756ms\nAll times: 720, 727, 728, 728, 729, 735, 735, 737, 738, 738, 740, 741, 743, 744, 745, 756, 757, 768, 771, 777ms"
          },
          {
            "name": "Repomix Pack (Windows)",
            "value": 1118,
            "range": "±19",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 1106ms, Q3: 1125ms\nAll times: 1102, 1105, 1105, 1105, 1106, 1106, 1108, 1110, 1114, 1115, 1118, 1120, 1122, 1123, 1124, 1125, 1128, 1130, 1136, 1141ms"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "koukun0120@gmail.com",
            "name": "Kazuki Yamada",
            "username": "yamadashy"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "e02cb66cd5e706e1bba364bca43f3e69d594de25",
          "message": "Merge commit from fork\n\nfix(mcp): secret-scan attach-sourced outputs before serving them",
          "timestamp": "2026-05-27T00:39:35+09:00",
          "tree_id": "5ffd112d7124d98e2cbaaaab002f06d9457edb9e",
          "url": "https://github.com/yamadashy/repomix/commit/e02cb66cd5e706e1bba364bca43f3e69d594de25"
        },
        "date": 1779810175965,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "Repomix Pack (macOS)",
            "value": 461,
            "range": "±47",
            "unit": "ms",
            "extra": "Median of 30 runs\nQ1: 452ms, Q3: 499ms\nAll times: 421, 423, 432, 435, 445, 451, 451, 452, 454, 455, 455, 455, 457, 458, 459, 461, 463, 471, 471, 478, 483, 483, 499, 502, 502, 519, 525, 532, 542, 566ms"
          },
          {
            "name": "Repomix Pack (Linux)",
            "value": 743,
            "range": "±11",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 735ms, Q3: 746ms\nAll times: 724, 727, 731, 732, 735, 735, 736, 739, 740, 741, 743, 743, 744, 745, 746, 746, 751, 755, 755, 771ms"
          },
          {
            "name": "Repomix Pack (Windows)",
            "value": 1124,
            "range": "±16",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 1118ms, Q3: 1134ms\nAll times: 1101, 1107, 1113, 1114, 1118, 1118, 1119, 1120, 1121, 1123, 1124, 1127, 1127, 1129, 1130, 1134, 1137, 1139, 1148, 1150ms"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "koukun0120@gmail.com",
            "name": "Kazuki Yamada",
            "username": "yamadashy"
          },
          "committer": {
            "email": "koukun0120@gmail.com",
            "name": "Kazuki Yamada",
            "username": "yamadashy"
          },
          "distinct": true,
          "id": "a7b93adfcdb11be923a9a092cceb1cb6739ef8e1",
          "message": "1.14.1",
          "timestamp": "2026-05-27T00:45:16+09:00",
          "tree_id": "2f42c3a6896c51d9050505e043ff4ee4561699a0",
          "url": "https://github.com/yamadashy/repomix/commit/a7b93adfcdb11be923a9a092cceb1cb6739ef8e1"
        },
        "date": 1779810712128,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "Repomix Pack (macOS)",
            "value": 473,
            "range": "±45",
            "unit": "ms",
            "extra": "Median of 30 runs\nQ1: 461ms, Q3: 506ms\nAll times: 449, 452, 455, 455, 458, 459, 459, 461, 463, 466, 466, 467, 467, 468, 472, 473, 474, 476, 483, 484, 491, 497, 506, 506, 517, 531, 537, 593, 656, 1278ms"
          },
          {
            "name": "Repomix Pack (Linux)",
            "value": 777,
            "range": "±24",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 771ms, Q3: 795ms\nAll times: 751, 760, 769, 770, 770, 771, 772, 774, 774, 775, 777, 781, 783, 792, 794, 795, 796, 801, 806, 813ms"
          },
          {
            "name": "Repomix Pack (Windows)",
            "value": 1076,
            "range": "±25",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 1064ms, Q3: 1089ms\nAll times: 1049, 1052, 1058, 1060, 1062, 1064, 1065, 1067, 1069, 1074, 1076, 1077, 1079, 1079, 1081, 1089, 1091, 1095, 1103, 1104ms"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "koukun0120@gmail.com",
            "name": "Kazuki Yamada",
            "username": "yamadashy"
          },
          "committer": {
            "email": "koukun0120@gmail.com",
            "name": "Kazuki Yamada",
            "username": "yamadashy"
          },
          "distinct": true,
          "id": "6d7800eada2e5a2e4d2ef24dc4c09a18348c5769",
          "message": "docs(release): Add v1.14.1 release notes\n\nintent(release): document the 1.14.1 security patch (GHSA-9mm9 argument injection, GHSA-hwpp MCP secret-scan bypass) alongside the token-count cache and Dart parsing improvements\ndecision(release-notes): lead with Security since updating is recommended for all users; omit website/deps/internal PRs per release-note guidelines\ndecision(nix): list nixpkgs install under Improvements (user-facing) and the dev flake under Development (contributor-facing), without pinning a nixpkgs version since it lags releases\n\nCo-Authored-By: Claude Opus 4.7 (1M context) <noreply@anthropic.com>",
          "timestamp": "2026-05-28T00:29:38+09:00",
          "tree_id": "a29a1cde6027fe0bfe9f55b6215b4772f3a39c4b",
          "url": "https://github.com/yamadashy/repomix/commit/6d7800eada2e5a2e4d2ef24dc4c09a18348c5769"
        },
        "date": 1779895884529,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "Repomix Pack (macOS)",
            "value": 594,
            "range": "±62",
            "unit": "ms",
            "extra": "Median of 30 runs\nQ1: 561ms, Q3: 623ms\nAll times: 486, 507, 512, 546, 553, 558, 559, 561, 562, 568, 574, 577, 583, 587, 592, 594, 596, 597, 599, 599, 611, 617, 623, 626, 629, 646, 654, 662, 748, 891ms"
          },
          {
            "name": "Repomix Pack (Linux)",
            "value": 769,
            "range": "±25",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 762ms, Q3: 787ms\nAll times: 742, 748, 753, 756, 761, 762, 762, 765, 765, 768, 769, 773, 776, 778, 787, 787, 790, 799, 801, 827ms"
          },
          {
            "name": "Repomix Pack (Windows)",
            "value": 1138,
            "range": "±34",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 1124ms, Q3: 1158ms\nAll times: 1111, 1113, 1115, 1116, 1122, 1124, 1127, 1131, 1136, 1137, 1138, 1139, 1145, 1145, 1150, 1158, 1214, 1231, 1362, 1365ms"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "koukun0120@gmail.com",
            "name": "Kazuki Yamada",
            "username": "yamadashy"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "66e8a508a001f6fdc2475390972885c1765a357f",
          "message": "Merge pull request #1603 from yamadashy/renovate/github-actions-non-major-dependencies\n\nchore(deps): update github-actions non-major dependencies",
          "timestamp": "2026-05-30T14:05:46+09:00",
          "tree_id": "e4457ce40da9384ffdbbdcf4cc2b6eecb25a0d24",
          "url": "https://github.com/yamadashy/repomix/commit/66e8a508a001f6fdc2475390972885c1765a357f"
        },
        "date": 1780117731021,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "Repomix Pack (macOS)",
            "value": 518,
            "range": "±55",
            "unit": "ms",
            "extra": "Median of 30 runs\nQ1: 491ms, Q3: 546ms\nAll times: 458, 460, 466, 478, 484, 489, 490, 491, 491, 495, 497, 511, 511, 514, 514, 518, 518, 521, 526, 528, 528, 532, 546, 560, 567, 579, 588, 596, 626, 649ms"
          },
          {
            "name": "Repomix Pack (Linux)",
            "value": 587,
            "range": "±12",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 581ms, Q3: 593ms\nAll times: 576, 577, 578, 579, 579, 581, 582, 584, 585, 587, 587, 589, 590, 591, 592, 593, 593, 595, 595, 644ms"
          },
          {
            "name": "Repomix Pack (Windows)",
            "value": 977,
            "range": "±38",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 962ms, Q3: 1000ms\nAll times: 945, 948, 951, 954, 955, 962, 965, 968, 968, 970, 977, 980, 982, 985, 986, 1000, 1042, 1044, 1068, 1267ms"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "koukun0120@gmail.com",
            "name": "Kazuki Yamada",
            "username": "yamadashy"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "d7d124b49abba58f0cccd091e7451bdba48337b7",
          "message": "Merge pull request #1609 from yamadashy/renovate/github-actions-non-major-dependencies\n\nchore(deps): update anthropics/claude-code-action action to v1.0.133",
          "timestamp": "2026-05-30T14:07:26+09:00",
          "tree_id": "98ae30ac5d925f764abb5e795271ec4aecb65279",
          "url": "https://github.com/yamadashy/repomix/commit/d7d124b49abba58f0cccd091e7451bdba48337b7"
        },
        "date": 1780118021284,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "Repomix Pack (macOS)",
            "value": 475,
            "range": "±39",
            "unit": "ms",
            "extra": "Median of 30 runs\nQ1: 460ms, Q3: 499ms\nAll times: 427, 437, 437, 439, 446, 450, 454, 460, 464, 464, 466, 467, 469, 471, 473, 475, 475, 476, 479, 480, 488, 490, 499, 503, 513, 526, 527, 529, 531, 533ms"
          },
          {
            "name": "Repomix Pack (Linux)",
            "value": 793,
            "range": "±19",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 784ms, Q3: 803ms\nAll times: 762, 771, 775, 780, 783, 784, 788, 789, 789, 793, 793, 794, 794, 797, 799, 803, 807, 811, 814, 816ms"
          },
          {
            "name": "Repomix Pack (Windows)",
            "value": 597,
            "range": "±14",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 592ms, Q3: 606ms\nAll times: 583, 586, 588, 590, 592, 592, 592, 594, 596, 596, 597, 599, 600, 601, 601, 606, 607, 608, 610, 618ms"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "koukun0120@gmail.com",
            "name": "Kazuki Yamada",
            "username": "yamadashy"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "921dd2393d5f88d792f3ce6e48299c1ea6c17499",
          "message": "Merge pull request #1604 from yamadashy/renovate/browser-non-major-dependencies\n\nchore(deps): update browser non-major dependencies",
          "timestamp": "2026-05-30T14:17:31+09:00",
          "tree_id": "76f6e843b991d780ae81dee83445d58e1511d330",
          "url": "https://github.com/yamadashy/repomix/commit/921dd2393d5f88d792f3ce6e48299c1ea6c17499"
        },
        "date": 1780118337169,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "Repomix Pack (macOS)",
            "value": 417,
            "range": "±19",
            "unit": "ms",
            "extra": "Median of 30 runs\nQ1: 409ms, Q3: 428ms\nAll times: 403, 404, 406, 406, 408, 408, 408, 409, 410, 410, 410, 413, 416, 417, 417, 417, 418, 421, 423, 424, 425, 426, 428, 428, 432, 436, 439, 441, 469, 680ms"
          },
          {
            "name": "Repomix Pack (Linux)",
            "value": 740,
            "range": "±16",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 734ms, Q3: 750ms\nAll times: 723, 729, 731, 731, 732, 734, 737, 737, 738, 739, 740, 742, 744, 745, 748, 750, 753, 763, 779, 798ms"
          },
          {
            "name": "Repomix Pack (Windows)",
            "value": 1024,
            "range": "±27",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 1011ms, Q3: 1038ms\nAll times: 1003, 1004, 1006, 1008, 1010, 1011, 1011, 1016, 1017, 1021, 1024, 1025, 1028, 1030, 1034, 1038, 1044, 1051, 1052, 1053ms"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "koukun0120@gmail.com",
            "name": "Kazuki Yamada",
            "username": "yamadashy"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "c90beaef0eb8b26cfe70752b82b5b602ca668972",
          "message": "Merge pull request #1605 from yamadashy/renovate/root-non-major-dependencies\n\nfix(deps): update root non-major dependencies",
          "timestamp": "2026-05-30T14:17:52+09:00",
          "tree_id": "0942dafe541fa3fa7ff7f480708db7fdcec78b15",
          "url": "https://github.com/yamadashy/repomix/commit/c90beaef0eb8b26cfe70752b82b5b602ca668972"
        },
        "date": 1780118522679,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "Repomix Pack (macOS)",
            "value": 659,
            "range": "±109",
            "unit": "ms",
            "extra": "Median of 30 runs\nQ1: 579ms, Q3: 688ms\nAll times: 489, 519, 534, 547, 554, 559, 570, 579, 597, 622, 624, 625, 629, 654, 655, 659, 660, 667, 670, 671, 671, 672, 688, 707, 716, 751, 751, 791, 792, 879ms"
          },
          {
            "name": "Repomix Pack (Linux)",
            "value": 721,
            "range": "±24",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 710ms, Q3: 734ms\nAll times: 692, 700, 701, 705, 707, 710, 710, 712, 718, 718, 721, 722, 725, 731, 734, 734, 737, 746, 755, 760ms"
          },
          {
            "name": "Repomix Pack (Windows)",
            "value": 1034,
            "range": "±10",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 1028ms, Q3: 1038ms\nAll times: 1017, 1024, 1024, 1025, 1027, 1028, 1029, 1032, 1032, 1032, 1034, 1034, 1035, 1037, 1037, 1038, 1044, 1050, 1056, 1058ms"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "koukun0120@gmail.com",
            "name": "Kazuki Yamada",
            "username": "yamadashy"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "416d042d43bf9901e0d3842853f7aa27a9895b8e",
          "message": "Merge pull request #1611 from yamadashy/chore/renovate-ignore-clack-prompts\n\nchore(renovate): Ignore @clack/prompts major update",
          "timestamp": "2026-05-30T14:52:40+09:00",
          "tree_id": "b67273f9ac0caeb8f5caeb1903543aec89d5fdc8",
          "url": "https://github.com/yamadashy/repomix/commit/416d042d43bf9901e0d3842853f7aa27a9895b8e"
        },
        "date": 1780120504139,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "Repomix Pack (macOS)",
            "value": 528,
            "range": "±171",
            "unit": "ms",
            "extra": "Median of 30 runs\nQ1: 464ms, Q3: 635ms\nAll times: 439, 441, 444, 448, 451, 455, 463, 464, 469, 470, 479, 479, 480, 497, 511, 528, 544, 586, 592, 602, 605, 617, 635, 650, 682, 689, 726, 737, 911, 1034ms"
          },
          {
            "name": "Repomix Pack (Linux)",
            "value": 753,
            "range": "±62",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 744ms, Q3: 806ms\nAll times: 733, 736, 738, 739, 742, 744, 745, 746, 752, 752, 753, 759, 761, 769, 777, 806, 835, 846, 851, 966ms"
          },
          {
            "name": "Repomix Pack (Windows)",
            "value": 757,
            "range": "±18",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 750ms, Q3: 768ms\nAll times: 742, 744, 746, 746, 749, 750, 750, 752, 755, 757, 757, 757, 757, 762, 762, 768, 779, 811, 868, 960ms"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "koukun0120@gmail.com",
            "name": "Kazuki Yamada",
            "username": "yamadashy"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "ae7a9c3844f0b439218e289f9f6d5ea526288b3e",
          "message": "Merge pull request #1607 from yamadashy/renovate/major-root-major-dependencies\n\nfix(deps): update root major dependencies (major)",
          "timestamp": "2026-05-30T18:27:41+09:00",
          "tree_id": "717a3107223373ffe8be0fcf11e2aaaa32a9e32d",
          "url": "https://github.com/yamadashy/repomix/commit/ae7a9c3844f0b439218e289f9f6d5ea526288b3e"
        },
        "date": 1780133391369,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "Repomix Pack (macOS)",
            "value": 505,
            "range": "±57",
            "unit": "ms",
            "extra": "Median of 30 runs\nQ1: 489ms, Q3: 546ms\nAll times: 474, 476, 478, 478, 479, 482, 489, 489, 490, 490, 498, 499, 499, 500, 502, 505, 507, 508, 511, 511, 522, 530, 546, 578, 582, 598, 599, 602, 606, 613ms"
          },
          {
            "name": "Repomix Pack (Linux)",
            "value": 854,
            "range": "±17",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 848ms, Q3: 865ms\nAll times: 834, 836, 841, 846, 847, 848, 850, 850, 850, 851, 854, 854, 854, 862, 862, 865, 867, 870, 871, 877ms"
          },
          {
            "name": "Repomix Pack (Windows)",
            "value": 1216,
            "range": "±20",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 1205ms, Q3: 1225ms\nAll times: 1195, 1197, 1200, 1200, 1205, 1205, 1206, 1211, 1213, 1216, 1216, 1218, 1219, 1223, 1224, 1225, 1232, 1234, 1239, 1243ms"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "koukun0120@gmail.com",
            "name": "Kazuki Yamada",
            "username": "yamadashy"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "c4eac374c285efab96cfa89de31f1335ce7b1983",
          "message": "Merge pull request #1613 from yamadashy/renovate/root-non-major-dependencies\n\nchore(deps): update dependency @typescript/native-preview to ^7.0.0-dev.20260523.1",
          "timestamp": "2026-05-30T18:28:44+09:00",
          "tree_id": "b1d6282aab3efc630ecb3ac4d250788aa2957021",
          "url": "https://github.com/yamadashy/repomix/commit/c4eac374c285efab96cfa89de31f1335ce7b1983"
        },
        "date": 1780133519519,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "Repomix Pack (macOS)",
            "value": 532,
            "range": "±73",
            "unit": "ms",
            "extra": "Median of 30 runs\nQ1: 513ms, Q3: 586ms\nAll times: 498, 500, 501, 506, 506, 506, 509, 513, 515, 516, 518, 519, 523, 527, 529, 532, 534, 535, 536, 539, 544, 552, 586, 594, 605, 612, 640, 641, 706, 796ms"
          },
          {
            "name": "Repomix Pack (Linux)",
            "value": 854,
            "range": "±26",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 841ms, Q3: 867ms\nAll times: 827, 827, 832, 840, 841, 841, 842, 847, 849, 853, 854, 855, 858, 858, 859, 867, 868, 875, 881, 901ms"
          },
          {
            "name": "Repomix Pack (Windows)",
            "value": 1037,
            "range": "±26",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 1030ms, Q3: 1056ms\nAll times: 1020, 1021, 1024, 1026, 1026, 1030, 1032, 1033, 1037, 1037, 1037, 1039, 1040, 1043, 1047, 1056, 1066, 1070, 1072, 1080ms"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "koukun0120@gmail.com",
            "name": "Kazuki Yamada",
            "username": "yamadashy"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "eb54625652e35d5937bcf1deb09368533f96faed",
          "message": "Merge pull request #1614 from yamadashy/ci/schema-update-auto-pr\n\nci(schema): Deliver schema updates via PR instead of direct push to main",
          "timestamp": "2026-06-03T22:10:52+09:00",
          "tree_id": "a3a0d9d8a04400c366e50739b9f5cfd9d94e5466",
          "url": "https://github.com/yamadashy/repomix/commit/eb54625652e35d5937bcf1deb09368533f96faed"
        },
        "date": 1780492350204,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "Repomix Pack (macOS)",
            "value": 595,
            "range": "±77",
            "unit": "ms",
            "extra": "Median of 30 runs\nQ1: 573ms, Q3: 650ms\nAll times: 535, 538, 543, 548, 555, 556, 563, 573, 573, 576, 580, 586, 589, 594, 595, 595, 610, 612, 613, 625, 633, 644, 650, 656, 667, 669, 671, 736, 790, 957ms"
          },
          {
            "name": "Repomix Pack (Linux)",
            "value": 856,
            "range": "±23",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 845ms, Q3: 868ms\nAll times: 818, 831, 834, 839, 839, 845, 846, 849, 849, 851, 856, 858, 858, 858, 866, 868, 870, 872, 873, 874ms"
          },
          {
            "name": "Repomix Pack (Windows)",
            "value": 1206,
            "range": "±21",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 1193ms, Q3: 1214ms\nAll times: 1177, 1190, 1190, 1191, 1193, 1193, 1195, 1197, 1203, 1205, 1206, 1208, 1208, 1209, 1214, 1214, 1216, 1225, 1231, 1241ms"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "koukun0120@gmail.com",
            "name": "Kazuki Yamada",
            "username": "yamadashy"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "4a6d4c8a7a88ba69958e2252e780368eb3924036",
          "message": "Merge pull request #1619 from yamadashy/dependabot/npm_and_yarn/npm_and_yarn-0a9c170602\n\nchore(deps): Bump hono from 4.12.18 to 4.12.23 in the npm_and_yarn group across 1 directory",
          "timestamp": "2026-06-05T15:19:37+09:00",
          "tree_id": "a7f22769430289d889cb5e5241ae758ca847b3a8",
          "url": "https://github.com/yamadashy/repomix/commit/4a6d4c8a7a88ba69958e2252e780368eb3924036"
        },
        "date": 1780640533466,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "Repomix Pack (macOS)",
            "value": 608,
            "range": "±128",
            "unit": "ms",
            "extra": "Median of 30 runs\nQ1: 547ms, Q3: 675ms\nAll times: 517, 520, 525, 531, 538, 545, 546, 547, 550, 552, 557, 566, 571, 574, 581, 608, 610, 631, 636, 642, 643, 665, 675, 686, 710, 726, 783, 816, 831, 872ms"
          },
          {
            "name": "Repomix Pack (Linux)",
            "value": 838,
            "range": "±13",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 829ms, Q3: 842ms\nAll times: 817, 818, 819, 824, 828, 829, 829, 829, 835, 838, 838, 839, 839, 841, 842, 842, 849, 856, 933, 981ms"
          },
          {
            "name": "Repomix Pack (Windows)",
            "value": 1021,
            "range": "±15",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 1008ms, Q3: 1023ms\nAll times: 988, 999, 1004, 1006, 1007, 1008, 1012, 1015, 1015, 1019, 1021, 1021, 1022, 1022, 1022, 1023, 1024, 1024, 1026, 1027ms"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "koukun0120@gmail.com",
            "name": "Kazuki Yamada",
            "username": "yamadashy"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "c117c9b2c2b935fd759b8ea9e0da1fabca560bfe",
          "message": "Merge pull request #1623 from yamadashy/ci/schema-update-main-only\n\nci(schema): Regenerate schema on main only, not on PR branches",
          "timestamp": "2026-06-05T21:16:31+09:00",
          "tree_id": "5a7893ed72a4a84c157a3a256a0d49a0b8c2f379",
          "url": "https://github.com/yamadashy/repomix/commit/c117c9b2c2b935fd759b8ea9e0da1fabca560bfe"
        },
        "date": 1780661889794,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "Repomix Pack (macOS)",
            "value": 666,
            "range": "±106",
            "unit": "ms",
            "extra": "Median of 30 runs\nQ1: 602ms, Q3: 708ms\nAll times: 552, 565, 582, 583, 585, 591, 597, 602, 612, 621, 622, 625, 625, 660, 661, 666, 669, 682, 695, 697, 702, 707, 708, 714, 724, 767, 806, 862, 872, 883ms"
          },
          {
            "name": "Repomix Pack (Linux)",
            "value": 842,
            "range": "±13",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 839ms, Q3: 852ms\nAll times: 825, 828, 829, 831, 839, 839, 840, 840, 841, 842, 842, 843, 843, 844, 847, 852, 853, 856, 860, 887ms"
          },
          {
            "name": "Repomix Pack (Windows)",
            "value": 1114,
            "range": "±31",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 1107ms, Q3: 1138ms\nAll times: 1090, 1094, 1099, 1102, 1104, 1107, 1108, 1108, 1111, 1111, 1114, 1115, 1118, 1129, 1135, 1138, 1139, 1141, 1155, 1162ms"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "koukun0120@gmail.com",
            "name": "Kazuki Yamada",
            "username": "yamadashy"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "edbe25eaa4a8f10d0ef68fc07e55881d13a4d3e8",
          "message": "Merge pull request #1621 from yamadashy/feat/token-budget-1616\n\nfeat(cli): Add --token-budget guard for CI/agent context limits",
          "timestamp": "2026-06-05T22:26:45+09:00",
          "tree_id": "38e4ced9ab1fb4008cfba49300e440d5f6901de0",
          "url": "https://github.com/yamadashy/repomix/commit/edbe25eaa4a8f10d0ef68fc07e55881d13a4d3e8"
        },
        "date": 1780666158777,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "Repomix Pack (macOS)",
            "value": 575,
            "range": "±79",
            "unit": "ms",
            "extra": "Median of 30 runs\nQ1: 530ms, Q3: 609ms\nAll times: 491, 494, 497, 504, 509, 511, 519, 530, 533, 553, 557, 563, 565, 566, 572, 575, 578, 578, 579, 591, 599, 601, 609, 611, 622, 630, 658, 674, 678, 765ms"
          },
          {
            "name": "Repomix Pack (Linux)",
            "value": 772,
            "range": "±16",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 759ms, Q3: 775ms\nAll times: 757, 757, 757, 758, 758, 759, 764, 770, 771, 772, 772, 773, 774, 774, 774, 775, 783, 784, 785, 794ms"
          },
          {
            "name": "Repomix Pack (Windows)",
            "value": 1198,
            "range": "±40",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 1183ms, Q3: 1223ms\nAll times: 1166, 1166, 1175, 1181, 1182, 1183, 1191, 1191, 1193, 1195, 1198, 1204, 1207, 1217, 1219, 1223, 1237, 1238, 1252, 1275ms"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "koukun0120@gmail.com",
            "name": "Kazuki Yamada",
            "username": "yamadashy"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "3b6018bb02e1341cad385cf8dbaeb3e5ad40654e",
          "message": "Merge pull request #1624 from yamadashy/renovate/github-actions-non-major-dependencies\n\nchore(deps): update github-actions non-major dependencies",
          "timestamp": "2026-06-07T17:18:44+09:00",
          "tree_id": "c015519684c9e90ec07ee9c6b14106fc5d73a706",
          "url": "https://github.com/yamadashy/repomix/commit/3b6018bb02e1341cad385cf8dbaeb3e5ad40654e"
        },
        "date": 1780820515172,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "Repomix Pack (macOS)",
            "value": 978,
            "range": "±197",
            "unit": "ms",
            "extra": "Median of 30 runs\nQ1: 923ms, Q3: 1120ms\nAll times: 828, 854, 881, 881, 882, 899, 906, 923, 924, 930, 938, 942, 946, 952, 958, 978, 979, 1034, 1035, 1042, 1046, 1107, 1120, 1121, 1122, 1125, 1140, 1161, 1181, 1603ms"
          },
          {
            "name": "Repomix Pack (Linux)",
            "value": 881,
            "range": "±20",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 870ms, Q3: 890ms\nAll times: 848, 849, 852, 854, 862, 870, 872, 872, 874, 874, 881, 882, 884, 886, 887, 890, 892, 897, 901, 909ms"
          },
          {
            "name": "Repomix Pack (Windows)",
            "value": 1260,
            "range": "±48",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 1249ms, Q3: 1297ms\nAll times: 1230, 1235, 1236, 1246, 1247, 1249, 1251, 1254, 1254, 1259, 1260, 1265, 1269, 1270, 1282, 1297, 1391, 1420, 1472, 1553ms"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "koukun0120@gmail.com",
            "name": "Kazuki Yamada",
            "username": "yamadashy"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "ec30f4bcc941e4d2c77f6d8c44e13fc91b82319a",
          "message": "Merge pull request #1626 from yamadashy/renovate/root-non-major-dependencies\n\nfix(deps): update root non-major dependencies",
          "timestamp": "2026-06-07T17:19:24+09:00",
          "tree_id": "711ffb64a4b43e491b7ef475eacf213b930f4198",
          "url": "https://github.com/yamadashy/repomix/commit/ec30f4bcc941e4d2c77f6d8c44e13fc91b82319a"
        },
        "date": 1780820646876,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "Repomix Pack (macOS)",
            "value": 647,
            "range": "±113",
            "unit": "ms",
            "extra": "Median of 30 runs\nQ1: 601ms, Q3: 714ms\nAll times: 487, 489, 518, 534, 554, 565, 598, 601, 609, 627, 634, 637, 643, 645, 647, 647, 655, 664, 689, 696, 701, 708, 714, 721, 725, 742, 752, 764, 767, 850ms"
          },
          {
            "name": "Repomix Pack (Linux)",
            "value": 750,
            "range": "±13",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 744ms, Q3: 757ms\nAll times: 735, 738, 739, 743, 744, 744, 748, 748, 749, 749, 750, 751, 752, 755, 757, 757, 759, 761, 767, 770ms"
          },
          {
            "name": "Repomix Pack (Windows)",
            "value": 1201,
            "range": "±29",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 1181ms, Q3: 1210ms\nAll times: 1169, 1175, 1176, 1178, 1179, 1181, 1182, 1185, 1185, 1188, 1201, 1203, 1207, 1208, 1208, 1210, 1213, 1217, 1218, 1232ms"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "koukun0120@gmail.com",
            "name": "Kazuki Yamada",
            "username": "yamadashy"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "0f0e4ef032b5a603fe0c7947f700c91ea219622e",
          "message": "Merge pull request #1629 from yamadashy/renovate/major-github-actions-major-dependencies\n\nchore(deps): update github-actions major dependencies to v3",
          "timestamp": "2026-06-07T17:22:07+09:00",
          "tree_id": "afe15ca015511a2aeed17d270a0d06ff3dd81a1f",
          "url": "https://github.com/yamadashy/repomix/commit/0f0e4ef032b5a603fe0c7947f700c91ea219622e"
        },
        "date": 1780820749269,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "Repomix Pack (macOS)",
            "value": 525,
            "range": "±58",
            "unit": "ms",
            "extra": "Median of 30 runs\nQ1: 504ms, Q3: 562ms\nAll times: 462, 465, 468, 474, 475, 491, 494, 504, 505, 505, 505, 507, 507, 508, 522, 525, 532, 533, 536, 539, 544, 550, 562, 567, 581, 589, 602, 621, 663, 689ms"
          },
          {
            "name": "Repomix Pack (Linux)",
            "value": 808,
            "range": "±13",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 805ms, Q3: 818ms\nAll times: 789, 794, 794, 795, 801, 805, 806, 806, 806, 807, 808, 809, 810, 811, 811, 818, 822, 822, 832, 856ms"
          },
          {
            "name": "Repomix Pack (Windows)",
            "value": 1075,
            "range": "±20",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 1067ms, Q3: 1087ms\nAll times: 1061, 1063, 1065, 1065, 1066, 1067, 1070, 1070, 1071, 1073, 1075, 1075, 1076, 1078, 1079, 1087, 1090, 1103, 1111, 1117ms"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "koukun0120@gmail.com",
            "name": "Kazuki Yamada",
            "username": "yamadashy"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "d62905673dd0e5bea9f335211e7c3814754cbed6",
          "message": "Merge pull request #1618 from Samsen879/fix-multiroot-output-paths\n\nfix multi-root duplicate relative paths",
          "timestamp": "2026-06-07T19:37:02+09:00",
          "tree_id": "fcfa9b334934e58c13a8c9068f0df7a91681a4fa",
          "url": "https://github.com/yamadashy/repomix/commit/d62905673dd0e5bea9f335211e7c3814754cbed6"
        },
        "date": 1780828718662,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "Repomix Pack (macOS)",
            "value": 477,
            "range": "±47",
            "unit": "ms",
            "extra": "Median of 30 runs\nQ1: 456ms, Q3: 503ms\nAll times: 447, 449, 452, 453, 454, 454, 455, 456, 457, 462, 464, 468, 470, 470, 475, 477, 478, 481, 482, 482, 486, 487, 503, 506, 507, 519, 520, 520, 539, 544ms"
          },
          {
            "name": "Repomix Pack (Linux)",
            "value": 810,
            "range": "±11",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 804ms, Q3: 815ms\nAll times: 793, 795, 797, 800, 801, 804, 804, 805, 806, 806, 810, 811, 813, 814, 814, 815, 821, 821, 822, 828ms"
          },
          {
            "name": "Repomix Pack (Windows)",
            "value": 1120,
            "range": "±15",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 1116ms, Q3: 1131ms\nAll times: 1090, 1091, 1103, 1113, 1115, 1116, 1117, 1118, 1120, 1120, 1120, 1121, 1121, 1122, 1124, 1131, 1189, 1190, 1273, 1477ms"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "koukun0120@gmail.com",
            "name": "Kazuki Yamada",
            "username": "yamadashy"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "fc69dcc31357d5db934f67ceaff4150f67e4735c",
          "message": "Merge pull request #1622 from Samsen879/fix-ignore-gitignore-conflict\n\nfix(file): keep ignored .gitignore rules active",
          "timestamp": "2026-06-08T00:33:17+09:00",
          "tree_id": "0f9a330968372237c5335d0717c3b2158eb81bbe",
          "url": "https://github.com/yamadashy/repomix/commit/fc69dcc31357d5db934f67ceaff4150f67e4735c"
        },
        "date": 1780846534580,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "Repomix Pack (macOS)",
            "value": 702,
            "range": "±352",
            "unit": "ms",
            "extra": "Median of 30 runs\nQ1: 620ms, Q3: 972ms\nAll times: 553, 556, 571, 600, 600, 606, 617, 620, 624, 631, 646, 655, 667, 676, 701, 702, 820, 858, 882, 935, 941, 943, 972, 973, 1016, 1093, 1141, 1250, 1305, 1418ms"
          },
          {
            "name": "Repomix Pack (Linux)",
            "value": 859,
            "range": "±25",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 846ms, Q3: 871ms\nAll times: 839, 841, 842, 843, 844, 846, 848, 849, 856, 857, 859, 860, 862, 866, 869, 871, 871, 872, 878, 886ms"
          },
          {
            "name": "Repomix Pack (Windows)",
            "value": 1211,
            "range": "±59",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 1198ms, Q3: 1257ms\nAll times: 1162, 1169, 1172, 1190, 1196, 1198, 1200, 1202, 1205, 1207, 1211, 1213, 1223, 1228, 1239, 1257, 1265, 1418, 1473, 1593ms"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "koukun0120@gmail.com",
            "name": "Kazuki Yamada",
            "username": "yamadashy"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "e7a8f86154d9d6253210122aed617e385deb301c",
          "message": "Merge pull request #1634 from yamadashy/renovate/github-actions-non-major-dependencies\n\nchore(deps): update github-actions non-major dependencies",
          "timestamp": "2026-06-13T16:57:49+09:00",
          "tree_id": "64bde3dde9ba0d5d4cc5d39f6a096c2c2e78e81d",
          "url": "https://github.com/yamadashy/repomix/commit/e7a8f86154d9d6253210122aed617e385deb301c"
        },
        "date": 1781337721720,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "Repomix Pack (macOS)",
            "value": 566,
            "range": "±81",
            "unit": "ms",
            "extra": "Median of 30 runs\nQ1: 533ms, Q3: 614ms\nAll times: 485, 494, 494, 503, 526, 530, 531, 533, 533, 539, 552, 552, 560, 560, 561, 566, 571, 593, 596, 601, 610, 613, 614, 614, 618, 642, 645, 650, 660, 839ms"
          },
          {
            "name": "Repomix Pack (Linux)",
            "value": 770,
            "range": "±14",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 765ms, Q3: 779ms\nAll times: 749, 758, 759, 759, 763, 765, 765, 769, 770, 770, 770, 770, 774, 775, 778, 779, 780, 784, 799, 799ms"
          },
          {
            "name": "Repomix Pack (Windows)",
            "value": 1133,
            "range": "±14",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 1122ms, Q3: 1136ms\nAll times: 1101, 1103, 1106, 1109, 1119, 1122, 1123, 1125, 1130, 1131, 1133, 1133, 1134, 1135, 1135, 1136, 1139, 1140, 1142, 1150ms"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "koukun0120@gmail.com",
            "name": "Kazuki Yamada",
            "username": "yamadashy"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "b337cd687226c9e120fa7d614e33be2ab6614918",
          "message": "Merge pull request #1637 from yamadashy/renovate/root-non-major-dependencies\n\nfix(deps): update root non-major dependencies",
          "timestamp": "2026-06-13T16:57:57+09:00",
          "tree_id": "3090d070d11bd1145c52c93de9094abd5fcc2ff6",
          "url": "https://github.com/yamadashy/repomix/commit/b337cd687226c9e120fa7d614e33be2ab6614918"
        },
        "date": 1781337884986,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "Repomix Pack (macOS)",
            "value": 528,
            "range": "±48",
            "unit": "ms",
            "extra": "Median of 30 runs\nQ1: 513ms, Q3: 561ms\nAll times: 478, 482, 494, 494, 507, 508, 510, 513, 513, 515, 515, 517, 519, 519, 522, 528, 528, 531, 548, 553, 555, 559, 561, 561, 562, 570, 589, 592, 595, 606ms"
          },
          {
            "name": "Repomix Pack (Linux)",
            "value": 812,
            "range": "±21",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 806ms, Q3: 827ms\nAll times: 783, 786, 798, 800, 806, 806, 806, 809, 810, 811, 812, 813, 820, 821, 825, 827, 828, 838, 839, 842ms"
          },
          {
            "name": "Repomix Pack (Windows)",
            "value": 1107,
            "range": "±18",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 1104ms, Q3: 1122ms\nAll times: 1094, 1094, 1095, 1098, 1099, 1104, 1104, 1105, 1105, 1107, 1107, 1109, 1113, 1115, 1115, 1122, 1122, 1122, 1128, 1130ms"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "koukun0120@gmail.com",
            "name": "Kazuki Yamada",
            "username": "yamadashy"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "94912c6be9848c05c9fa5bf94c9d5061bd8946ce",
          "message": "Merge pull request #1638 from yamadashy/renovate/browser-non-major-dependencies\n\nchore(deps): update browser non-major dependencies to ^7.0.0-dev.20260606.1",
          "timestamp": "2026-06-13T17:07:55+09:00",
          "tree_id": "ab8e8b5019ebbf8dc68c14c02692363842abb64a",
          "url": "https://github.com/yamadashy/repomix/commit/94912c6be9848c05c9fa5bf94c9d5061bd8946ce"
        },
        "date": 1781338198786,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "Repomix Pack (macOS)",
            "value": 539,
            "range": "±43",
            "unit": "ms",
            "extra": "Median of 30 runs\nQ1: 522ms, Q3: 565ms\nAll times: 502, 511, 514, 514, 515, 520, 522, 522, 530, 530, 532, 534, 534, 534, 538, 539, 542, 549, 551, 554, 562, 563, 565, 567, 571, 590, 603, 615, 635, 651ms"
          },
          {
            "name": "Repomix Pack (Linux)",
            "value": 779,
            "range": "±15",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 771ms, Q3: 786ms\nAll times: 755, 756, 764, 766, 771, 771, 771, 773, 774, 778, 779, 779, 783, 785, 786, 786, 787, 789, 791, 797ms"
          },
          {
            "name": "Repomix Pack (Windows)",
            "value": 1093,
            "range": "±162",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 1078ms, Q3: 1240ms\nAll times: 1066, 1067, 1067, 1068, 1076, 1078, 1078, 1085, 1087, 1092, 1093, 1093, 1098, 1102, 1115, 1240, 1251, 1253, 1321, 1593ms"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "koukun0120@gmail.com",
            "name": "Kazuki Yamada",
            "username": "yamadashy"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "9c19926ad23b573d3f8f1cd8e2b7b46a909f87f6",
          "message": "Merge pull request #1639 from yamadashy/renovate/root-non-major-dependencies\n\nchore(deps): update root non-major dependencies to ^7.0.0-dev.20260606.1",
          "timestamp": "2026-06-13T17:07:59+09:00",
          "tree_id": "19bef00cab02f5c767e952dcde75738464c0aba8",
          "url": "https://github.com/yamadashy/repomix/commit/9c19926ad23b573d3f8f1cd8e2b7b46a909f87f6"
        },
        "date": 1781338413880,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "Repomix Pack (macOS)",
            "value": 529,
            "range": "±41",
            "unit": "ms",
            "extra": "Median of 30 runs\nQ1: 507ms, Q3: 548ms\nAll times: 486, 487, 493, 494, 498, 498, 501, 507, 519, 519, 522, 522, 523, 524, 528, 529, 533, 539, 541, 542, 545, 545, 548, 567, 586, 589, 593, 648, 681, 710ms"
          },
          {
            "name": "Repomix Pack (Linux)",
            "value": 635,
            "range": "±12",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 632ms, Q3: 644ms\nAll times: 623, 623, 624, 627, 628, 632, 634, 634, 634, 634, 635, 640, 640, 642, 643, 644, 649, 652, 657, 663ms"
          },
          {
            "name": "Repomix Pack (Windows)",
            "value": 1130,
            "range": "±15",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 1120ms, Q3: 1135ms\nAll times: 1112, 1114, 1114, 1116, 1119, 1120, 1123, 1124, 1126, 1126, 1130, 1132, 1133, 1134, 1134, 1135, 1156, 1158, 1161, 1175ms"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "koukun0120@gmail.com",
            "name": "Kazuki Yamada",
            "username": "yamadashy"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "915f2af824d38fe6a04eaa7885b530cfb940ce9b",
          "message": "Merge pull request #1641 from yamadashy/renovate/major-root-major-dependencies\n\nfix(deps): update root major dependencies to v15",
          "timestamp": "2026-06-13T17:35:16+09:00",
          "tree_id": "ece2c7d7f1dbbd10ee344d655b360cf0649220b9",
          "url": "https://github.com/yamadashy/repomix/commit/915f2af824d38fe6a04eaa7885b530cfb940ce9b"
        },
        "date": 1781339810056,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "Repomix Pack (macOS)",
            "value": 478,
            "range": "±20",
            "unit": "ms",
            "extra": "Median of 30 runs\nQ1: 473ms, Q3: 493ms\nAll times: 465, 470, 470, 471, 471, 472, 473, 473, 473, 473, 473, 473, 474, 477, 477, 478, 479, 481, 485, 487, 492, 493, 493, 494, 496, 498, 510, 513, 517, 565ms"
          },
          {
            "name": "Repomix Pack (Linux)",
            "value": 809,
            "range": "±32",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 796ms, Q3: 828ms\nAll times: 781, 787, 788, 789, 794, 796, 801, 801, 806, 808, 809, 812, 812, 813, 816, 828, 833, 834, 878, 940ms"
          },
          {
            "name": "Repomix Pack (Windows)",
            "value": 1167,
            "range": "±49",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 1151ms, Q3: 1200ms\nAll times: 1093, 1108, 1120, 1131, 1139, 1151, 1153, 1158, 1158, 1164, 1167, 1168, 1175, 1179, 1180, 1200, 1202, 1270, 1373, 1607ms"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "koukun0120@gmail.com",
            "name": "Kazuki Yamada",
            "username": "yamadashy"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "d7abd413dd88adc73eb62a9c0536f41e8c6e42fa",
          "message": "Merge pull request #1628 from serhiizghama/feat/auto-detect-github-shorthand\n\nfeat(cli): auto-detect GitHub shorthand (owner/repo) in positional arguments",
          "timestamp": "2026-06-14T20:51:42+09:00",
          "tree_id": "ccf6bd0d6a35035a8f9f78612082ba91562e4a74",
          "url": "https://github.com/yamadashy/repomix/commit/d7abd413dd88adc73eb62a9c0536f41e8c6e42fa"
        },
        "date": 1781438005458,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "Repomix Pack (macOS)",
            "value": 493,
            "range": "±40",
            "unit": "ms",
            "extra": "Median of 30 runs\nQ1: 485ms, Q3: 525ms\nAll times: 473, 479, 482, 483, 483, 483, 484, 485, 485, 485, 487, 487, 487, 490, 492, 493, 495, 498, 509, 510, 520, 522, 525, 526, 532, 533, 537, 545, 623, 678ms"
          },
          {
            "name": "Repomix Pack (Linux)",
            "value": 875,
            "range": "±17",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 867ms, Q3: 884ms\nAll times: 862, 862, 863, 864, 865, 867, 868, 870, 871, 872, 875, 876, 877, 882, 883, 884, 884, 889, 899, 913ms"
          },
          {
            "name": "Repomix Pack (Windows)",
            "value": 1360,
            "range": "±207",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 1184ms, Q3: 1391ms\nAll times: 1154, 1173, 1176, 1178, 1180, 1184, 1187, 1189, 1269, 1320, 1360, 1364, 1380, 1385, 1390, 1391, 1419, 1422, 1426, 1437ms"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "koukun0120@gmail.com",
            "name": "Kazuki Yamada",
            "username": "yamadashy"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "249b8429a1daa71a6253f0a0f2cb3544666ffd3b",
          "message": "Merge pull request #1650 from yamadashy/dependabot/npm_and_yarn/browser/npm_and_yarn-bed0206944\n\nchore(deps-dev): Bump vite from 8.0.13 to 8.0.16 in /browser in the npm_and_yarn group across 1 directory",
          "timestamp": "2026-06-18T00:01:46+09:00",
          "tree_id": "1a9f01e054bfff57462c84187281965bc2cbf7ad",
          "url": "https://github.com/yamadashy/repomix/commit/249b8429a1daa71a6253f0a0f2cb3544666ffd3b"
        },
        "date": 1781708619877,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "Repomix Pack (macOS)",
            "value": 677,
            "range": "±167",
            "unit": "ms",
            "extra": "Median of 30 runs\nQ1: 566ms, Q3: 733ms\nAll times: 497, 500, 520, 523, 549, 558, 559, 566, 596, 613, 614, 636, 645, 672, 675, 677, 679, 709, 721, 722, 727, 731, 733, 736, 737, 742, 746, 767, 828, 858ms"
          },
          {
            "name": "Repomix Pack (Linux)",
            "value": 773,
            "range": "±16",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 763ms, Q3: 779ms\nAll times: 758, 759, 760, 760, 761, 763, 763, 766, 768, 769, 773, 774, 774, 777, 778, 779, 789, 844, 947, 988ms"
          },
          {
            "name": "Repomix Pack (Windows)",
            "value": 1247,
            "range": "±30",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 1233ms, Q3: 1263ms\nAll times: 1218, 1223, 1224, 1230, 1233, 1233, 1234, 1237, 1243, 1245, 1247, 1249, 1250, 1250, 1251, 1263, 1264, 1273, 1284, 1286ms"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "koukun0120@gmail.com",
            "name": "Kazuki Yamada",
            "username": "yamadashy"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "f3741808966bdea4dda82e4e270433de8ace0a66",
          "message": "Merge pull request #1643 from yamadashy/feat/file-watch-option\n\nfeat(cli): add --watch / -w option to auto re-pack on file changes",
          "timestamp": "2026-06-18T00:13:07+09:00",
          "tree_id": "cdefc0641fa153bbef64c3f76568e7f8ed075223",
          "url": "https://github.com/yamadashy/repomix/commit/f3741808966bdea4dda82e4e270433de8ace0a66"
        },
        "date": 1781709353503,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "Repomix Pack (macOS)",
            "value": 569,
            "range": "±93",
            "unit": "ms",
            "extra": "Median of 30 runs\nQ1: 528ms, Q3: 621ms\nAll times: 509, 510, 511, 511, 512, 517, 527, 528, 535, 556, 557, 557, 562, 563, 564, 569, 571, 574, 577, 593, 593, 608, 621, 623, 624, 626, 628, 643, 727, 863ms"
          },
          {
            "name": "Repomix Pack (Linux)",
            "value": 845,
            "range": "±21",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 829ms, Q3: 850ms\nAll times: 809, 818, 827, 827, 827, 829, 830, 834, 837, 837, 845, 846, 846, 849, 849, 850, 850, 855, 856, 859ms"
          },
          {
            "name": "Repomix Pack (Windows)",
            "value": 1179,
            "range": "±22",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 1169ms, Q3: 1191ms\nAll times: 1152, 1159, 1159, 1161, 1169, 1169, 1175, 1177, 1178, 1179, 1179, 1181, 1185, 1190, 1191, 1191, 1195, 1201, 1213, 1250ms"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "koukun0120@gmail.com",
            "name": "Kazuki Yamada",
            "username": "yamadashy"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "43cb2516173e2364bdbd05b4a5d8ef53236f97a2",
          "message": "Merge pull request #1652 from yamadashy/dependabot/npm_and_yarn/npm_and_yarn-90127496af\n\nchore(deps): Bump the npm_and_yarn group across 3 directories with 4 updates",
          "timestamp": "2026-06-18T23:47:32+09:00",
          "tree_id": "47b3c185a3979d67d18d42700c41de650dd13e3b",
          "url": "https://github.com/yamadashy/repomix/commit/43cb2516173e2364bdbd05b4a5d8ef53236f97a2"
        },
        "date": 1781794227928,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "Repomix Pack (macOS)",
            "value": 565,
            "range": "±72",
            "unit": "ms",
            "extra": "Median of 30 runs\nQ1: 521ms, Q3: 593ms\nAll times: 501, 501, 505, 510, 510, 514, 518, 521, 521, 523, 535, 536, 539, 544, 548, 565, 565, 569, 570, 574, 576, 584, 593, 606, 621, 645, 656, 658, 674, 712ms"
          },
          {
            "name": "Repomix Pack (Linux)",
            "value": 835,
            "range": "±11",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 830ms, Q3: 841ms\nAll times: 821, 824, 826, 828, 830, 830, 833, 833, 834, 835, 835, 837, 837, 838, 840, 841, 843, 843, 852, 864ms"
          },
          {
            "name": "Repomix Pack (Windows)",
            "value": 1058,
            "range": "±33",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 1039ms, Q3: 1072ms\nAll times: 1017, 1024, 1028, 1033, 1034, 1039, 1047, 1049, 1050, 1052, 1058, 1060, 1064, 1065, 1067, 1072, 1077, 1079, 1088, 1093ms"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "koukun0120@gmail.com",
            "name": "Kazuki Yamada",
            "username": "yamadashy"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "4865f5bc7cd2b8215a20c6f45ffe70c1dead699e",
          "message": "Merge pull request #1657 from yamadashy/dependabot/npm_and_yarn/browser/npm_and_yarn-3213b4e331\n\nchore(deps): Bump undici from 7.25.0 to 7.28.0 in /browser in the npm_and_yarn group across 1 directory",
          "timestamp": "2026-06-18T23:52:46+09:00",
          "tree_id": "b2fa9225e5091b54d1d184b67a4d4b8c5338dde2",
          "url": "https://github.com/yamadashy/repomix/commit/4865f5bc7cd2b8215a20c6f45ffe70c1dead699e"
        },
        "date": 1781794495363,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "Repomix Pack (macOS)",
            "value": 851,
            "range": "±95",
            "unit": "ms",
            "extra": "Median of 30 runs\nQ1: 789ms, Q3: 884ms\nAll times: 745, 759, 766, 766, 767, 777, 780, 789, 797, 798, 805, 813, 819, 838, 851, 851, 853, 860, 861, 870, 880, 883, 884, 884, 897, 899, 938, 939, 948, 964ms"
          },
          {
            "name": "Repomix Pack (Linux)",
            "value": 810,
            "range": "±14",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 803ms, Q3: 817ms\nAll times: 792, 797, 797, 800, 802, 803, 805, 805, 808, 810, 810, 810, 812, 812, 816, 817, 818, 823, 826, 837ms"
          },
          {
            "name": "Repomix Pack (Windows)",
            "value": 1147,
            "range": "±135",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 1130ms, Q3: 1265ms\nAll times: 1108, 1115, 1118, 1121, 1129, 1130, 1130, 1136, 1137, 1144, 1147, 1147, 1154, 1158, 1163, 1265, 1268, 1329, 1361, 1406ms"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "koukun0120@gmail.com",
            "name": "Kazuki Yamada",
            "username": "yamadashy"
          },
          "committer": {
            "email": "koukun0120@gmail.com",
            "name": "Kazuki Yamada",
            "username": "yamadashy"
          },
          "distinct": true,
          "id": "bb4ac4763faeb7fc3d31438f072a6946b5b290b9",
          "message": "1.15.0\n\nCo-Authored-By: Claude Opus 4.8 (1M context) <noreply@anthropic.com>",
          "timestamp": "2026-06-19T00:19:03+09:00",
          "tree_id": "9bf73568e26cc5f0740cd3273ca86fc233183e7d",
          "url": "https://github.com/yamadashy/repomix/commit/bb4ac4763faeb7fc3d31438f072a6946b5b290b9"
        },
        "date": 1781796079842,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "Repomix Pack (macOS)",
            "value": 688,
            "range": "±223",
            "unit": "ms",
            "extra": "Median of 30 runs\nQ1: 570ms, Q3: 793ms\nAll times: 514, 531, 540, 542, 553, 558, 562, 570, 601, 602, 606, 609, 619, 634, 683, 688, 719, 725, 758, 759, 766, 784, 793, 827, 832, 867, 871, 894, 907, 968ms"
          },
          {
            "name": "Repomix Pack (Linux)",
            "value": 871,
            "range": "±25",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 855ms, Q3: 880ms\nAll times: 839, 841, 843, 844, 846, 855, 856, 863, 867, 871, 871, 872, 872, 873, 874, 880, 888, 901, 933, 1116ms"
          },
          {
            "name": "Repomix Pack (Windows)",
            "value": 1234,
            "range": "±19",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 1222ms, Q3: 1241ms\nAll times: 1198, 1203, 1209, 1214, 1219, 1222, 1226, 1228, 1230, 1232, 1234, 1235, 1236, 1238, 1238, 1241, 1242, 1243, 1244, 1263ms"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "koukun0120@gmail.com",
            "name": "Kazuki Yamada",
            "username": "yamadashy"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "77fe4df591cb4ee61c152cb2e2fefe1738cdf610",
          "message": "Merge pull request #1649 from WilliamK112/expose-skill-project-name\n\nfeat(cli): expose skill project name option",
          "timestamp": "2026-06-20T19:35:35+09:00",
          "tree_id": "dfb48d37cc2136abc13e37c4cb6eee0bd1a36ccc",
          "url": "https://github.com/yamadashy/repomix/commit/77fe4df591cb4ee61c152cb2e2fefe1738cdf610"
        },
        "date": 1781951855263,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "Repomix Pack (macOS)",
            "value": 536,
            "range": "±75",
            "unit": "ms",
            "extra": "Median of 30 runs\nQ1: 517ms, Q3: 592ms\nAll times: 484, 487, 488, 488, 496, 500, 504, 517, 519, 519, 524, 527, 534, 534, 535, 536, 537, 538, 549, 553, 553, 565, 592, 620, 623, 637, 678, 684, 783, 788ms"
          },
          {
            "name": "Repomix Pack (Linux)",
            "value": 795,
            "range": "±16",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 786ms, Q3: 802ms\nAll times: 782, 783, 784, 785, 785, 786, 787, 793, 793, 794, 795, 795, 799, 799, 799, 802, 803, 803, 803, 810ms"
          },
          {
            "name": "Repomix Pack (Windows)",
            "value": 977,
            "range": "±48",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 970ms, Q3: 1018ms\nAll times: 957, 964, 966, 968, 968, 970, 971, 973, 975, 977, 977, 981, 986, 1006, 1009, 1018, 1026, 1034, 1038, 1216ms"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "koukun0120@gmail.com",
            "name": "Kazuki Yamada",
            "username": "yamadashy"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "f6b8a399d627209e267f71ce01cb86aa8ef3b8ba",
          "message": "Merge pull request #1659 from yamadashy/renovate/github-actions-non-major-dependencies\n\nchore(deps): update github-actions non-major dependencies",
          "timestamp": "2026-06-20T19:48:05+09:00",
          "tree_id": "d9f248edce2a7da41f036a8fae487c18e25dbd43",
          "url": "https://github.com/yamadashy/repomix/commit/f6b8a399d627209e267f71ce01cb86aa8ef3b8ba"
        },
        "date": 1781952590398,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "Repomix Pack (macOS)",
            "value": 493,
            "range": "±25",
            "unit": "ms",
            "extra": "Median of 30 runs\nQ1: 484ms, Q3: 509ms\nAll times: 479, 479, 479, 480, 480, 480, 483, 484, 485, 485, 486, 487, 487, 489, 491, 493, 495, 496, 502, 502, 503, 504, 509, 535, 543, 561, 577, 588, 598, 653ms"
          },
          {
            "name": "Repomix Pack (Linux)",
            "value": 845,
            "range": "±13",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 841ms, Q3: 854ms\nAll times: 826, 829, 833, 833, 835, 841, 844, 844, 844, 845, 845, 845, 847, 849, 851, 854, 861, 864, 903, 935ms"
          },
          {
            "name": "Repomix Pack (Windows)",
            "value": 1161,
            "range": "±24",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 1154ms, Q3: 1178ms\nAll times: 1129, 1139, 1150, 1152, 1153, 1154, 1155, 1155, 1158, 1158, 1161, 1164, 1167, 1168, 1171, 1178, 1182, 1186, 1195, 1197ms"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "koukun0120@gmail.com",
            "name": "Kazuki Yamada",
            "username": "yamadashy"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "923ae99bba1707facc2b59102da927780bce079c",
          "message": "Merge pull request #1660 from yamadashy/renovate/browser-non-major-dependencies\n\nchore(deps): update browser non-major dependencies",
          "timestamp": "2026-06-20T19:49:25+09:00",
          "tree_id": "a46d3c66887507d962143c62d0b77819e13ad4d0",
          "url": "https://github.com/yamadashy/repomix/commit/923ae99bba1707facc2b59102da927780bce079c"
        },
        "date": 1781952747855,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "Repomix Pack (macOS)",
            "value": 497,
            "range": "±30",
            "unit": "ms",
            "extra": "Median of 30 runs\nQ1: 486ms, Q3: 516ms\nAll times: 467, 469, 472, 482, 483, 483, 483, 486, 490, 492, 492, 493, 493, 494, 495, 497, 497, 500, 507, 507, 511, 516, 516, 526, 529, 530, 532, 549, 566, 576ms"
          },
          {
            "name": "Repomix Pack (Linux)",
            "value": 903,
            "range": "±23",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 891ms, Q3: 914ms\nAll times: 871, 873, 881, 883, 888, 891, 892, 893, 895, 901, 903, 905, 906, 907, 913, 914, 916, 918, 928, 1002ms"
          },
          {
            "name": "Repomix Pack (Windows)",
            "value": 1234,
            "range": "±17",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 1230ms, Q3: 1247ms\nAll times: 1212, 1213, 1216, 1221, 1227, 1230, 1230, 1231, 1232, 1233, 1234, 1238, 1239, 1240, 1241, 1247, 1249, 1252, 1283, 1298ms"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "koukun0120@gmail.com",
            "name": "Kazuki Yamada",
            "username": "yamadashy"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "2028d37c06a9bb0cd17325bbf2d30cd5dd4d7140",
          "message": "Merge pull request #1664 from yamadashy/dependabot/npm_and_yarn/npm_and_yarn-f37c866118\n\nchore(deps): Bump the npm_and_yarn group across 2 directories with 1 update",
          "timestamp": "2026-06-20T21:30:04+09:00",
          "tree_id": "83b302dbf53344e7be59fbf602ebf6e6b987daca",
          "url": "https://github.com/yamadashy/repomix/commit/2028d37c06a9bb0cd17325bbf2d30cd5dd4d7140"
        },
        "date": 1781958742445,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "Repomix Pack (macOS)",
            "value": 522,
            "range": "±60",
            "unit": "ms",
            "extra": "Median of 30 runs\nQ1: 504ms, Q3: 564ms\nAll times: 481, 493, 496, 501, 501, 501, 501, 504, 504, 505, 506, 510, 511, 518, 520, 522, 523, 524, 527, 528, 532, 541, 564, 569, 582, 586, 589, 600, 608, 645ms"
          },
          {
            "name": "Repomix Pack (Linux)",
            "value": 757,
            "range": "±14",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 750ms, Q3: 764ms\nAll times: 745, 747, 748, 748, 749, 750, 753, 753, 755, 756, 757, 757, 760, 761, 761, 764, 774, 776, 779, 782ms"
          },
          {
            "name": "Repomix Pack (Windows)",
            "value": 1212,
            "range": "±18",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 1202ms, Q3: 1220ms\nAll times: 1181, 1192, 1196, 1199, 1200, 1202, 1203, 1204, 1211, 1212, 1212, 1213, 1213, 1215, 1220, 1220, 1220, 1221, 1226, 1250ms"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "koukun0120@gmail.com",
            "name": "Kazuki Yamada",
            "username": "yamadashy"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "661a4df8df50ae8d1c872bc4f5f3063fe3ffc621",
          "message": "Merge pull request #1632 from serhiizghama/fix/file-manipulator-case-insensitive-extension\n\nfix(core): Match file extensions case-insensitively in getFileManipulator",
          "timestamp": "2026-06-20T22:30:11+09:00",
          "tree_id": "8cc750d3b6e6aa0d69634f8b040a42326fc7e418",
          "url": "https://github.com/yamadashy/repomix/commit/661a4df8df50ae8d1c872bc4f5f3063fe3ffc621"
        },
        "date": 1781962322346,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "Repomix Pack (macOS)",
            "value": 516,
            "range": "±48",
            "unit": "ms",
            "extra": "Median of 30 runs\nQ1: 505ms, Q3: 553ms\nAll times: 483, 484, 499, 500, 502, 503, 503, 505, 506, 508, 508, 511, 512, 513, 514, 516, 520, 520, 523, 526, 526, 539, 553, 554, 564, 575, 581, 583, 585, 707ms"
          },
          {
            "name": "Repomix Pack (Linux)",
            "value": 883,
            "range": "±15",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 879ms, Q3: 894ms\nAll times: 866, 867, 867, 875, 877, 879, 881, 882, 882, 883, 883, 885, 886, 889, 890, 894, 897, 903, 911, 928ms"
          },
          {
            "name": "Repomix Pack (Windows)",
            "value": 1479,
            "range": "±74",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 1452ms, Q3: 1526ms\nAll times: 1387, 1422, 1427, 1439, 1445, 1452, 1460, 1467, 1475, 1478, 1479, 1498, 1502, 1507, 1520, 1526, 1533, 1543, 1544, 1695ms"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "koukun0120@gmail.com",
            "name": "Kazuki Yamada",
            "username": "yamadashy"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "7a9833efb36c7d1156f9ad1df7de32538a1cc82a",
          "message": "Merge pull request #1665 from yamadashy/docs/file-cohesion-guideline\n\ndocs: Reframe the 250-line rule as a cohesion-review signal",
          "timestamp": "2026-06-20T23:54:09+09:00",
          "tree_id": "a3b242d39c68a8b54d4e585e796b54dd4fcd7215",
          "url": "https://github.com/yamadashy/repomix/commit/7a9833efb36c7d1156f9ad1df7de32538a1cc82a"
        },
        "date": 1781967336005,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "Repomix Pack (macOS)",
            "value": 531,
            "range": "±48",
            "unit": "ms",
            "extra": "Median of 30 runs\nQ1: 507ms, Q3: 555ms\nAll times: 477, 486, 494, 495, 499, 500, 501, 507, 507, 508, 508, 509, 509, 519, 528, 531, 535, 537, 539, 543, 548, 554, 555, 571, 571, 578, 582, 600, 636, 651ms"
          },
          {
            "name": "Repomix Pack (Linux)",
            "value": 821,
            "range": "±23",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 812ms, Q3: 835ms\nAll times: 801, 806, 810, 811, 812, 812, 814, 818, 820, 821, 821, 826, 829, 832, 832, 835, 835, 838, 860, 868ms"
          },
          {
            "name": "Repomix Pack (Windows)",
            "value": 1239,
            "range": "±21",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 1224ms, Q3: 1245ms\nAll times: 1210, 1211, 1218, 1220, 1221, 1224, 1227, 1233, 1236, 1238, 1239, 1241, 1243, 1243, 1244, 1245, 1245, 1251, 1255, 1265ms"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "koukun0120@gmail.com",
            "name": "Kazuki Yamada",
            "username": "yamadashy"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "095d078b465eba6c9c55cc2000224918e997341c",
          "message": "Merge pull request #1646 from Samsen879/feature/path-style\n\nAdd cwd-relative output path style",
          "timestamp": "2026-06-21T13:46:18+09:00",
          "tree_id": "1e001f5743aad2c3c27c572301feb2e1686aa52a",
          "url": "https://github.com/yamadashy/repomix/commit/095d078b465eba6c9c55cc2000224918e997341c"
        },
        "date": 1782017276355,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "Repomix Pack (macOS)",
            "value": 582,
            "range": "±132",
            "unit": "ms",
            "extra": "Median of 30 runs\nQ1: 524ms, Q3: 656ms\nAll times: 498, 502, 517, 517, 518, 520, 522, 524, 533, 541, 542, 559, 565, 571, 576, 582, 599, 599, 629, 645, 653, 654, 656, 658, 701, 711, 827, 868, 872, 936ms"
          },
          {
            "name": "Repomix Pack (Linux)",
            "value": 769,
            "range": "±22",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 754ms, Q3: 776ms\nAll times: 746, 750, 750, 750, 751, 754, 754, 759, 760, 761, 769, 769, 770, 770, 773, 776, 779, 785, 794, 805ms"
          },
          {
            "name": "Repomix Pack (Windows)",
            "value": 1141,
            "range": "±24",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 1130ms, Q3: 1154ms\nAll times: 1101, 1117, 1121, 1126, 1128, 1130, 1137, 1137, 1138, 1139, 1141, 1142, 1143, 1148, 1151, 1154, 1160, 1162, 1167, 1181ms"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "koukun0120@gmail.com",
            "name": "Kazuki Yamada",
            "username": "yamadashy"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "f04db0088ec00969436a0878bdae8f43176f9e11",
          "message": "Merge pull request #1631 from Samsen879/codex/fix-remote-split-output-copy\n\nfix(cli): copy split output files after remote packing",
          "timestamp": "2026-06-22T00:15:00+09:00",
          "tree_id": "912dc1acf2d96ef0ce452465fe8818ad2ab58688",
          "url": "https://github.com/yamadashy/repomix/commit/f04db0088ec00969436a0878bdae8f43176f9e11"
        },
        "date": 1782055021770,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "Repomix Pack (macOS)",
            "value": 534,
            "range": "±34",
            "unit": "ms",
            "extra": "Median of 30 runs\nQ1: 517ms, Q3: 551ms\nAll times: 503, 503, 510, 510, 512, 513, 515, 517, 519, 520, 522, 526, 526, 528, 530, 534, 534, 534, 541, 547, 551, 551, 551, 555, 556, 570, 587, 599, 600, 633ms"
          },
          {
            "name": "Repomix Pack (Linux)",
            "value": 882,
            "range": "±25",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 877ms, Q3: 902ms\nAll times: 862, 864, 870, 875, 876, 877, 878, 879, 881, 882, 882, 898, 900, 900, 902, 902, 904, 905, 909, 909ms"
          },
          {
            "name": "Repomix Pack (Windows)",
            "value": 1491,
            "range": "±29",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 1482ms, Q3: 1511ms\nAll times: 1462, 1469, 1470, 1471, 1481, 1482, 1483, 1484, 1486, 1487, 1491, 1493, 1500, 1505, 1506, 1511, 1512, 1535, 1543, 1570ms"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "koukun0120@gmail.com",
            "name": "Kazuki Yamada",
            "username": "yamadashy"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "a6605f5f436dda649a103a39477ec542da3320ce",
          "message": "Merge pull request #1671 from yamadashy/renovate/browser-non-major-dependencies\n\nchore(deps): update browser non-major dependencies",
          "timestamp": "2026-06-27T17:53:50+09:00",
          "tree_id": "461e40bc2feaf5535eb696a1f1a7c734860f528d",
          "url": "https://github.com/yamadashy/repomix/commit/a6605f5f436dda649a103a39477ec542da3320ce"
        },
        "date": 1782550627144,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "Repomix Pack (macOS)",
            "value": 491,
            "range": "±17",
            "unit": "ms",
            "extra": "Median of 30 runs\nQ1: 485ms, Q3: 502ms\nAll times: 473, 476, 483, 483, 484, 484, 485, 485, 486, 486, 487, 488, 488, 489, 490, 491, 493, 495, 495, 495, 501, 501, 502, 505, 518, 521, 522, 553, 568, 574ms"
          },
          {
            "name": "Repomix Pack (Linux)",
            "value": 764,
            "range": "±14",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 754ms, Q3: 768ms\nAll times: 747, 753, 753, 753, 754, 754, 756, 761, 761, 762, 764, 764, 766, 767, 767, 768, 779, 779, 780, 783ms"
          },
          {
            "name": "Repomix Pack (Windows)",
            "value": 1434,
            "range": "±35",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 1418ms, Q3: 1453ms\nAll times: 1402, 1405, 1411, 1416, 1417, 1418, 1418, 1428, 1429, 1431, 1434, 1435, 1441, 1447, 1451, 1453, 1456, 1458, 1461, 1464ms"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "koukun0120@gmail.com",
            "name": "Kazuki Yamada",
            "username": "yamadashy"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "7b0cfa387990230edd5b729e3e2257aba9526ace",
          "message": "Merge pull request #1673 from yamadashy/renovate/root-non-major-dependencies\n\nchore(deps): update root non-major dependencies",
          "timestamp": "2026-06-27T21:23:49+09:00",
          "tree_id": "edb5e18cf7f52c74011d4b7d602a6082936d4ff6",
          "url": "https://github.com/yamadashy/repomix/commit/7b0cfa387990230edd5b729e3e2257aba9526ace"
        },
        "date": 1782563129007,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "Repomix Pack (macOS)",
            "value": 501,
            "range": "±19",
            "unit": "ms",
            "extra": "Median of 30 runs\nQ1: 496ms, Q3: 515ms\nAll times: 487, 489, 490, 490, 494, 495, 495, 496, 497, 497, 498, 499, 499, 500, 500, 501, 501, 501, 506, 507, 512, 514, 515, 516, 519, 525, 526, 544, 578, 602ms"
          },
          {
            "name": "Repomix Pack (Linux)",
            "value": 499,
            "range": "±78",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 491ms, Q3: 569ms\nAll times: 473, 480, 480, 484, 489, 491, 491, 492, 492, 493, 499, 506, 507, 508, 548, 569, 611, 612, 630, 709ms"
          },
          {
            "name": "Repomix Pack (Windows)",
            "value": 1231,
            "range": "±40",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 1218ms, Q3: 1258ms\nAll times: 1203, 1204, 1214, 1215, 1215, 1218, 1221, 1222, 1225, 1230, 1231, 1236, 1240, 1255, 1256, 1258, 1266, 1270, 1371, 1434ms"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "koukun0120@gmail.com",
            "name": "Kazuki Yamada",
            "username": "yamadashy"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "cc06cb0e12586fdf00e06965fd9cf0938273efdc",
          "message": "Merge pull request #1674 from yamadashy/renovate/browser-non-major-dependencies\n\nchore(deps): update dependency @typescript/native-preview to ^7.0.0-dev.20260620.1",
          "timestamp": "2026-06-27T22:10:57+09:00",
          "tree_id": "5912c944996b003718d38b05db8279ee35b30bc2",
          "url": "https://github.com/yamadashy/repomix/commit/cc06cb0e12586fdf00e06965fd9cf0938273efdc"
        },
        "date": 1782565944556,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "Repomix Pack (macOS)",
            "value": 787,
            "range": "±145",
            "unit": "ms",
            "extra": "Median of 30 runs\nQ1: 721ms, Q3: 866ms\nAll times: 605, 615, 615, 618, 664, 709, 715, 721, 733, 756, 759, 760, 764, 786, 787, 787, 799, 819, 820, 828, 828, 841, 866, 871, 905, 950, 951, 984, 986, 1030ms"
          },
          {
            "name": "Repomix Pack (Linux)",
            "value": 876,
            "range": "±20",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 870ms, Q3: 890ms\nAll times: 846, 854, 868, 868, 870, 870, 872, 873, 875, 875, 876, 877, 883, 884, 889, 890, 892, 893, 893, 909ms"
          },
          {
            "name": "Repomix Pack (Windows)",
            "value": 1220,
            "range": "±23",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 1212ms, Q3: 1235ms\nAll times: 1191, 1201, 1204, 1208, 1208, 1212, 1212, 1218, 1218, 1219, 1220, 1227, 1227, 1231, 1231, 1235, 1242, 1245, 1245, 1250ms"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "koukun0120@gmail.com",
            "name": "Kazuki Yamada",
            "username": "yamadashy"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "c104402a22fee4ffa6b9e3885d6fdf144476d8b6",
          "message": "Merge pull request #1670 from yamadashy/renovate/github-actions-non-major-dependencies\n\nchore(deps): update github-actions non-major dependencies",
          "timestamp": "2026-06-27T22:12:38+09:00",
          "tree_id": "3a7ba3763a40c863fd3bb6c658cf8da12a855943",
          "url": "https://github.com/yamadashy/repomix/commit/c104402a22fee4ffa6b9e3885d6fdf144476d8b6"
        },
        "date": 1782566040763,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "Repomix Pack (macOS)",
            "value": 569,
            "range": "±88",
            "unit": "ms",
            "extra": "Median of 30 runs\nQ1: 528ms, Q3: 616ms\nAll times: 490, 499, 507, 510, 510, 517, 521, 528, 530, 532, 533, 537, 559, 564, 565, 569, 576, 589, 601, 602, 610, 615, 616, 623, 629, 633, 643, 657, 659, 662ms"
          },
          {
            "name": "Repomix Pack (Linux)",
            "value": 852,
            "range": "±22",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 842ms, Q3: 864ms\nAll times: 833, 835, 839, 840, 840, 842, 844, 849, 850, 851, 852, 854, 856, 859, 862, 864, 866, 876, 889, 989ms"
          },
          {
            "name": "Repomix Pack (Windows)",
            "value": 1215,
            "range": "±20",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 1207ms, Q3: 1227ms\nAll times: 1195, 1200, 1201, 1204, 1206, 1207, 1208, 1210, 1213, 1215, 1215, 1220, 1223, 1225, 1225, 1227, 1232, 1236, 1243, 1244ms"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "koukun0120@gmail.com",
            "name": "Kazuki Yamada",
            "username": "yamadashy"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "5f94efc87852dce44731ca9461e2e38847006375",
          "message": "Merge pull request #1676 from yamadashy/chore/remove-homebrew-autobump-workflow\n\nchore(ci): Remove redundant Homebrew bump workflow",
          "timestamp": "2026-06-27T23:31:33+09:00",
          "tree_id": "532d0ad17d9ba066d929e4cc3757ef33ee9f4d42",
          "url": "https://github.com/yamadashy/repomix/commit/5f94efc87852dce44731ca9461e2e38847006375"
        },
        "date": 1782570796405,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "Repomix Pack (macOS)",
            "value": 506,
            "range": "±37",
            "unit": "ms",
            "extra": "Median of 30 runs\nQ1: 490ms, Q3: 527ms\nAll times: 483, 485, 486, 486, 489, 489, 489, 490, 491, 495, 495, 496, 501, 501, 504, 506, 507, 508, 512, 517, 517, 518, 527, 533, 538, 547, 548, 549, 551, 556ms"
          },
          {
            "name": "Repomix Pack (Linux)",
            "value": 902,
            "range": "±23",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 886ms, Q3: 909ms\nAll times: 875, 880, 880, 882, 883, 886, 892, 894, 900, 900, 902, 905, 907, 908, 909, 909, 915, 917, 926, 936ms"
          },
          {
            "name": "Repomix Pack (Windows)",
            "value": 787,
            "range": "±11",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 781ms, Q3: 792ms\nAll times: 778, 779, 780, 780, 781, 781, 782, 785, 785, 786, 787, 787, 789, 789, 790, 792, 793, 795, 796, 806ms"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "koukun0120@gmail.com",
            "name": "Kazuki Yamada",
            "username": "yamadashy"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "51c03e9ef6bd519bc5b144f7420d5e4b2d845508",
          "message": "Merge pull request #1653 from PMDevSolutions/feat/output-patterns-inclusion-level\n\nfeat(output): add per-file inclusion levels (output.patterns)",
          "timestamp": "2026-06-28T18:38:56+09:00",
          "tree_id": "a4040f3a93e059bf8d03b8838acb0299cc5252fe",
          "url": "https://github.com/yamadashy/repomix/commit/51c03e9ef6bd519bc5b144f7420d5e4b2d845508"
        },
        "date": 1782639627844,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "Repomix Pack (macOS)",
            "value": 515,
            "range": "±18",
            "unit": "ms",
            "extra": "Median of 30 runs\nQ1: 505ms, Q3: 523ms\nAll times: 493, 499, 499, 501, 501, 502, 502, 505, 506, 511, 512, 513, 514, 514, 514, 515, 515, 517, 518, 518, 519, 520, 523, 528, 533, 540, 540, 553, 555, 581ms"
          },
          {
            "name": "Repomix Pack (Linux)",
            "value": 869,
            "range": "±15",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 862ms, Q3: 877ms\nAll times: 827, 853, 854, 855, 861, 862, 864, 865, 866, 868, 869, 870, 871, 875, 876, 877, 887, 891, 893, 893ms"
          },
          {
            "name": "Repomix Pack (Windows)",
            "value": 1222,
            "range": "±16",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 1213ms, Q3: 1229ms\nAll times: 1191, 1201, 1202, 1211, 1211, 1213, 1213, 1215, 1216, 1217, 1222, 1223, 1223, 1224, 1224, 1229, 1235, 1238, 1241, 1248ms"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "koukun0120@gmail.com",
            "name": "Kazuki Yamada",
            "username": "yamadashy"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "acb4e9f72606ac9f08eee1719ef40f7e54739f18",
          "message": "Merge pull request #1679 from yamadashy/fix/compress-graceful-degradation\n\nfix(core): fall back to uncompressed content when tree-sitter compression fails",
          "timestamp": "2026-06-29T00:28:08+09:00",
          "tree_id": "3158e9d25099bbb6695afac4fdac48406e6d67a5",
          "url": "https://github.com/yamadashy/repomix/commit/acb4e9f72606ac9f08eee1719ef40f7e54739f18"
        },
        "date": 1782660592092,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "Repomix Pack (macOS)",
            "value": 808,
            "range": "±106",
            "unit": "ms",
            "extra": "Median of 30 runs\nQ1: 747ms, Q3: 853ms\nAll times: 640, 649, 681, 706, 723, 741, 742, 747, 755, 761, 763, 786, 797, 800, 802, 808, 815, 819, 821, 831, 836, 842, 853, 854, 858, 859, 868, 887, 897, 949ms"
          },
          {
            "name": "Repomix Pack (Linux)",
            "value": 801,
            "range": "±18",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 793ms, Q3: 811ms\nAll times: 781, 789, 790, 790, 792, 793, 794, 794, 799, 799, 801, 802, 805, 806, 810, 811, 811, 812, 815, 816ms"
          },
          {
            "name": "Repomix Pack (Windows)",
            "value": 1220,
            "range": "±16",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 1209ms, Q3: 1225ms\nAll times: 1190, 1204, 1205, 1207, 1208, 1209, 1211, 1213, 1215, 1216, 1220, 1220, 1221, 1223, 1224, 1225, 1230, 1235, 1253, 1260ms"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "koukun0120@gmail.com",
            "name": "Kazuki Yamada",
            "username": "yamadashy"
          },
          "committer": {
            "email": "koukun0120@gmail.com",
            "name": "Kazuki Yamada",
            "username": "yamadashy"
          },
          "distinct": true,
          "id": "e98afd55061dce37dc6070fc98bb61218939fdf8",
          "message": "1.16.0",
          "timestamp": "2026-06-29T23:18:24+09:00",
          "tree_id": "3d1abdb7c12d7378ac93d2540bf91f07890a4577",
          "url": "https://github.com/yamadashy/repomix/commit/e98afd55061dce37dc6070fc98bb61218939fdf8"
        },
        "date": 1782742831498,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "Repomix Pack (macOS)",
            "value": 623,
            "range": "±58",
            "unit": "ms",
            "extra": "Median of 30 runs\nQ1: 609ms, Q3: 667ms\nAll times: 565, 590, 592, 600, 603, 605, 605, 609, 614, 617, 620, 620, 621, 622, 622, 623, 625, 630, 643, 658, 659, 666, 667, 670, 674, 677, 683, 687, 689, 698ms"
          },
          {
            "name": "Repomix Pack (Linux)",
            "value": 861,
            "range": "±40",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 844ms, Q3: 884ms\nAll times: 831, 840, 843, 843, 843, 844, 847, 854, 857, 861, 861, 862, 864, 871, 882, 884, 884, 885, 885, 887ms"
          },
          {
            "name": "Repomix Pack (Windows)",
            "value": 1295,
            "range": "±41",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 1273ms, Q3: 1314ms\nAll times: 1236, 1263, 1263, 1268, 1269, 1273, 1274, 1277, 1288, 1292, 1295, 1296, 1302, 1303, 1306, 1314, 1322, 1334, 1450, 1751ms"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "koukun0120@gmail.com",
            "name": "Kazuki Yamada",
            "username": "yamadashy"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "7876cf7eb1bbe46a5042b07405edf81aa0e6626e",
          "message": "Merge pull request #1684 from yamadashy/ci/schema-update-github-token\n\nci(schema): Use GITHUB_TOKEN instead of COMMITTER_TOKEN for schema PR",
          "timestamp": "2026-06-29T23:49:33+09:00",
          "tree_id": "affcc6bcc501b9519332cba2d264a38615e03d04",
          "url": "https://github.com/yamadashy/repomix/commit/7876cf7eb1bbe46a5042b07405edf81aa0e6626e"
        },
        "date": 1782744688278,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "Repomix Pack (macOS)",
            "value": 1098,
            "range": "±201",
            "unit": "ms",
            "extra": "Median of 30 runs\nQ1: 1007ms, Q3: 1208ms\nAll times: 893, 901, 923, 930, 936, 967, 980, 1007, 1030, 1041, 1052, 1069, 1075, 1084, 1086, 1098, 1121, 1126, 1134, 1164, 1168, 1174, 1208, 1220, 1223, 1230, 1238, 1429, 1491, 1571ms"
          },
          {
            "name": "Repomix Pack (Linux)",
            "value": 826,
            "range": "±17",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 820ms, Q3: 837ms\nAll times: 813, 815, 816, 817, 818, 820, 820, 821, 822, 824, 826, 827, 829, 829, 833, 837, 839, 845, 851, 858ms"
          },
          {
            "name": "Repomix Pack (Windows)",
            "value": 1219,
            "range": "±124",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 1202ms, Q3: 1326ms\nAll times: 1183, 1183, 1187, 1199, 1200, 1202, 1204, 1207, 1211, 1216, 1219, 1222, 1227, 1235, 1251, 1326, 1331, 1333, 1335, 1348ms"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "koukun0120@gmail.com",
            "name": "Kazuki Yamada",
            "username": "yamadashy"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "6873d5212227998a4de7395744acc1f2d894cc20",
          "message": "Merge pull request #1681 from isaka1022/fix/tree-sitter-memory-leak\n\nfix(core): free web-tree-sitter Tree after parsing to avoid WASM heap leak",
          "timestamp": "2026-06-30T23:42:43+09:00",
          "tree_id": "e918b1347dd141aba65698cecfcfda6a0bdaa176",
          "url": "https://github.com/yamadashy/repomix/commit/6873d5212227998a4de7395744acc1f2d894cc20"
        },
        "date": 1782830719005,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "Repomix Pack (macOS)",
            "value": 805,
            "range": "±137",
            "unit": "ms",
            "extra": "Median of 30 runs\nQ1: 751ms, Q3: 888ms\nAll times: 650, 662, 664, 673, 710, 723, 747, 751, 776, 783, 785, 788, 794, 795, 798, 805, 811, 818, 829, 873, 875, 887, 888, 906, 912, 950, 1032, 1049, 1219, 1266ms"
          },
          {
            "name": "Repomix Pack (Linux)",
            "value": 923,
            "range": "±26",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 909ms, Q3: 935ms\nAll times: 876, 901, 901, 907, 908, 909, 913, 914, 916, 921, 923, 926, 928, 932, 935, 935, 936, 938, 943, 956ms"
          },
          {
            "name": "Repomix Pack (Windows)",
            "value": 1443,
            "range": "±23",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 1433ms, Q3: 1456ms\nAll times: 1416, 1418, 1421, 1424, 1428, 1433, 1434, 1436, 1438, 1440, 1443, 1445, 1453, 1453, 1453, 1456, 1457, 1468, 1505, 1512ms"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "koukun0120@gmail.com",
            "name": "Kazuki Yamada",
            "username": "yamadashy"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "083e31b65a489a774e8ab16965692ff05619f8f2",
          "message": "Merge pull request #1683 from serhiizghama/fix/strip-comments-esm-cjs-extensions\n\nfix(core): strip comments from .mjs/.cjs/.mts/.cts files",
          "timestamp": "2026-07-02T00:10:02+09:00",
          "tree_id": "978d271e2a7498e7e596f1e212ae667005f92367",
          "url": "https://github.com/yamadashy/repomix/commit/083e31b65a489a774e8ab16965692ff05619f8f2"
        },
        "date": 1782918744833,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "Repomix Pack (macOS)",
            "value": 784,
            "range": "±177",
            "unit": "ms",
            "extra": "Median of 30 runs\nQ1: 670ms, Q3: 847ms\nAll times: 563, 576, 584, 618, 636, 650, 664, 670, 697, 703, 731, 743, 764, 769, 774, 784, 793, 796, 797, 812, 837, 839, 847, 854, 879, 931, 938, 989, 1021, 1120ms"
          },
          {
            "name": "Repomix Pack (Linux)",
            "value": 849,
            "range": "±50",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 837ms, Q3: 887ms\nAll times: 825, 826, 829, 835, 836, 837, 837, 846, 846, 848, 849, 850, 850, 864, 883, 887, 944, 964, 979, 996ms"
          },
          {
            "name": "Repomix Pack (Windows)",
            "value": 1246,
            "range": "±55",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 1228ms, Q3: 1283ms\nAll times: 1220, 1221, 1223, 1225, 1226, 1228, 1232, 1233, 1235, 1238, 1246, 1247, 1265, 1272, 1275, 1283, 1296, 1297, 1303, 1308ms"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "koukun0120@gmail.com",
            "name": "Kazuki Yamada",
            "username": "yamadashy"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "9a3962779163344f20eba7037bb8bfd91d13f186",
          "message": "Merge pull request #1693 from yamadashy/renovate/root-non-major-dependencies\n\nfix(deps): update root non-major dependencies",
          "timestamp": "2026-07-04T18:18:31+09:00",
          "tree_id": "36a2baa7dc0422c6ce906e881449655741d88e86",
          "url": "https://github.com/yamadashy/repomix/commit/9a3962779163344f20eba7037bb8bfd91d13f186"
        },
        "date": 1783156872363,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "Repomix Pack (macOS)",
            "value": 500,
            "range": "±18",
            "unit": "ms",
            "extra": "Median of 30 runs\nQ1: 494ms, Q3: 512ms\nAll times: 467, 472, 478, 485, 486, 488, 490, 494, 494, 495, 495, 496, 498, 499, 499, 500, 501, 502, 504, 504, 504, 505, 512, 516, 521, 526, 526, 557, 564, 565ms"
          },
          {
            "name": "Repomix Pack (Linux)",
            "value": 830,
            "range": "±42",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 815ms, Q3: 857ms\nAll times: 810, 810, 811, 813, 814, 815, 818, 818, 826, 827, 830, 833, 835, 843, 852, 857, 860, 864, 874, 878ms"
          },
          {
            "name": "Repomix Pack (Windows)",
            "value": 1196,
            "range": "±13",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 1188ms, Q3: 1201ms\nAll times: 1173, 1177, 1179, 1185, 1187, 1188, 1188, 1191, 1195, 1196, 1196, 1197, 1198, 1200, 1200, 1201, 1224, 1225, 1228, 1239ms"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "koukun0120@gmail.com",
            "name": "Kazuki Yamada",
            "username": "yamadashy"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "bd992f56b3ab39f4b85bc2800d3ae5fc93bd4354",
          "message": "Merge pull request #1695 from yamadashy/renovate/browser-non-major-dependencies\n\nchore(deps): update browser non-major dependencies",
          "timestamp": "2026-07-04T18:18:39+09:00",
          "tree_id": "9dc11ad9b62c344c99570d6e84abd05f29f0f77f",
          "url": "https://github.com/yamadashy/repomix/commit/bd992f56b3ab39f4b85bc2800d3ae5fc93bd4354"
        },
        "date": 1783156970781,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "Repomix Pack (macOS)",
            "value": 495,
            "range": "±19",
            "unit": "ms",
            "extra": "Median of 30 runs\nQ1: 486ms, Q3: 505ms\nAll times: 480, 480, 480, 482, 484, 485, 485, 486, 487, 488, 490, 490, 490, 491, 494, 495, 499, 500, 500, 501, 502, 503, 505, 513, 515, 519, 558, 569, 577, 595ms"
          },
          {
            "name": "Repomix Pack (Linux)",
            "value": 881,
            "range": "±12",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 876ms, Q3: 888ms\nAll times: 862, 863, 873, 873, 874, 876, 877, 878, 878, 881, 881, 883, 884, 884, 887, 888, 898, 905, 916, 979ms"
          },
          {
            "name": "Repomix Pack (Windows)",
            "value": 1060,
            "range": "±36",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 1047ms, Q3: 1083ms\nAll times: 1026, 1037, 1038, 1041, 1041, 1047, 1052, 1053, 1059, 1060, 1060, 1064, 1065, 1067, 1070, 1083, 1085, 1086, 1104, 1122ms"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "koukun0120@gmail.com",
            "name": "Kazuki Yamada",
            "username": "yamadashy"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "3d93fafbef96bfb0398e482dd04c83db09aca26b",
          "message": "Merge pull request #1692 from yamadashy/renovate/github-actions-non-major-dependencies\n\nchore(deps): update github-actions non-major dependencies",
          "timestamp": "2026-07-04T18:23:10+09:00",
          "tree_id": "eb2ab748938218d25b017206be604ecb9988ee13",
          "url": "https://github.com/yamadashy/repomix/commit/3d93fafbef96bfb0398e482dd04c83db09aca26b"
        },
        "date": 1783157090621,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "Repomix Pack (macOS)",
            "value": 1078,
            "range": "±146",
            "unit": "ms",
            "extra": "Median of 30 runs\nQ1: 989ms, Q3: 1135ms\nAll times: 857, 908, 924, 926, 974, 977, 984, 989, 1020, 1023, 1025, 1026, 1034, 1046, 1052, 1078, 1094, 1094, 1101, 1101, 1110, 1132, 1135, 1139, 1144, 1155, 1159, 1162, 1199, 1409ms"
          },
          {
            "name": "Repomix Pack (Linux)",
            "value": 915,
            "range": "±20",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 909ms, Q3: 929ms\nAll times: 903, 903, 906, 908, 908, 909, 910, 913, 914, 915, 915, 916, 918, 924, 929, 929, 930, 935, 951, 975ms"
          },
          {
            "name": "Repomix Pack (Windows)",
            "value": 1150,
            "range": "±11",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 1145ms, Q3: 1156ms\nAll times: 1129, 1129, 1131, 1140, 1141, 1145, 1145, 1146, 1146, 1146, 1150, 1151, 1155, 1155, 1156, 1156, 1158, 1160, 1169, 1175ms"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "koukun0120@gmail.com",
            "name": "Kazuki Yamada",
            "username": "yamadashy"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "eb1c6dd77d29215d16fa5de4ebf77c055006aaa9",
          "message": "Merge pull request #1696 from yamadashy/renovate/major-github-actions-major-dependencies\n\nchore(deps): update github-actions major dependencies to v7",
          "timestamp": "2026-07-04T18:23:35+09:00",
          "tree_id": "fb07a8a43c641f1da81002b89197bfeaf3403251",
          "url": "https://github.com/yamadashy/repomix/commit/eb1c6dd77d29215d16fa5de4ebf77c055006aaa9"
        },
        "date": 1783157205521,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "Repomix Pack (macOS)",
            "value": 508,
            "range": "±14",
            "unit": "ms",
            "extra": "Median of 30 runs\nQ1: 504ms, Q3: 518ms\nAll times: 489, 494, 496, 499, 501, 501, 503, 504, 504, 505, 505, 507, 507, 507, 508, 508, 511, 512, 512, 513, 513, 515, 518, 520, 522, 523, 530, 531, 560, 576ms"
          },
          {
            "name": "Repomix Pack (Linux)",
            "value": 874,
            "range": "±25",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 863ms, Q3: 888ms\nAll times: 848, 854, 858, 860, 861, 863, 865, 866, 868, 872, 874, 875, 880, 885, 885, 888, 891, 892, 897, 906ms"
          },
          {
            "name": "Repomix Pack (Windows)",
            "value": 1127,
            "range": "±11",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 1121ms, Q3: 1132ms\nAll times: 1106, 1109, 1113, 1115, 1120, 1121, 1122, 1123, 1124, 1124, 1127, 1128, 1129, 1132, 1132, 1132, 1135, 1137, 1154, 1165ms"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "koukun0120@gmail.com",
            "name": "Kazuki Yamada",
            "username": "yamadashy"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "ea6fccb963c4109e80220557667e61b055a10b56",
          "message": "Merge pull request #1690 from yamadashy/dependabot/npm_and_yarn/browser/npm_and_yarn-3213b4e331\n\nchore(deps): Bump undici from 7.27.2 to 7.28.0 in /browser in the npm_and_yarn group across 1 directory",
          "timestamp": "2026-07-04T18:27:38+09:00",
          "tree_id": "6c6d81a595433d65a1b9a2e7bdfb31145ebe7afa",
          "url": "https://github.com/yamadashy/repomix/commit/ea6fccb963c4109e80220557667e61b055a10b56"
        },
        "date": 1783157353796,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "Repomix Pack (macOS)",
            "value": 505,
            "range": "±23",
            "unit": "ms",
            "extra": "Median of 30 runs\nQ1: 493ms, Q3: 516ms\nAll times: 482, 488, 489, 490, 490, 492, 492, 493, 494, 495, 497, 497, 501, 504, 504, 505, 508, 509, 509, 512, 513, 514, 516, 522, 536, 536, 549, 551, 552, 563ms"
          },
          {
            "name": "Repomix Pack (Linux)",
            "value": 882,
            "range": "±21",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 870ms, Q3: 891ms\nAll times: 860, 863, 865, 866, 870, 870, 872, 874, 878, 879, 882, 883, 884, 887, 890, 891, 891, 892, 892, 899ms"
          },
          {
            "name": "Repomix Pack (Windows)",
            "value": 1237,
            "range": "±21",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 1231ms, Q3: 1252ms\nAll times: 1198, 1203, 1215, 1223, 1229, 1231, 1231, 1232, 1235, 1237, 1237, 1239, 1239, 1240, 1241, 1252, 1253, 1254, 1258, 1262ms"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "koukun0120@gmail.com",
            "name": "Kazuki Yamada",
            "username": "yamadashy"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "d4ab9fcad996d81558538381a0022244f687e7b2",
          "message": "Merge pull request #1697 from yamadashy/fix/zizmor-adhoc-packages-ignore\n\nchore(ci): Ignore adhoc-packages zizmor findings for intentional installs",
          "timestamp": "2026-07-04T22:13:11+09:00",
          "tree_id": "96b75e96b4a67e49e67c3ff735761271a2238fb4",
          "url": "https://github.com/yamadashy/repomix/commit/d4ab9fcad996d81558538381a0022244f687e7b2"
        },
        "date": 1783170924327,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "Repomix Pack (macOS)",
            "value": 533,
            "range": "±26",
            "unit": "ms",
            "extra": "Median of 30 runs\nQ1: 526ms, Q3: 552ms\nAll times: 510, 514, 516, 516, 518, 519, 520, 526, 526, 527, 527, 530, 531, 531, 532, 533, 536, 536, 543, 543, 548, 552, 552, 552, 552, 557, 560, 577, 604, 606ms"
          },
          {
            "name": "Repomix Pack (Linux)",
            "value": 867,
            "range": "±20",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 854ms, Q3: 874ms\nAll times: 839, 841, 849, 854, 854, 854, 855, 856, 857, 863, 867, 867, 869, 873, 874, 874, 877, 879, 881, 891ms"
          },
          {
            "name": "Repomix Pack (Windows)",
            "value": 1188,
            "range": "±33",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 1175ms, Q3: 1208ms\nAll times: 1169, 1169, 1170, 1172, 1174, 1175, 1178, 1180, 1182, 1183, 1188, 1190, 1191, 1192, 1202, 1208, 1213, 1264, 1368, 1577ms"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "koukun0120@gmail.com",
            "name": "Kazuki Yamada",
            "username": "yamadashy"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "f9befb06c690d1f20d66e868fc9def8e4886947a",
          "message": "Merge pull request #1698 from yamadashy/chore/renovate-weekend-schedule\n\nchore(renovate): Extend schedule to full weekend window",
          "timestamp": "2026-07-04T22:57:41+09:00",
          "tree_id": "11a90c9621886194d7802ce27072bdf79e62c25f",
          "url": "https://github.com/yamadashy/repomix/commit/f9befb06c690d1f20d66e868fc9def8e4886947a"
        },
        "date": 1783173571671,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "Repomix Pack (macOS)",
            "value": 582,
            "range": "±140",
            "unit": "ms",
            "extra": "Median of 30 runs\nQ1: 541ms, Q3: 681ms\nAll times: 517, 519, 534, 535, 539, 540, 540, 541, 546, 552, 560, 561, 563, 571, 571, 582, 612, 627, 630, 645, 673, 680, 681, 779, 798, 845, 860, 948, 980, 1123ms"
          },
          {
            "name": "Repomix Pack (Linux)",
            "value": 916,
            "range": "±37",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 907ms, Q3: 944ms\nAll times: 888, 896, 896, 901, 902, 907, 911, 912, 913, 913, 916, 928, 931, 933, 944, 944, 946, 956, 958, 980ms"
          },
          {
            "name": "Repomix Pack (Windows)",
            "value": 1277,
            "range": "±62",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 1263ms, Q3: 1325ms\nAll times: 1237, 1241, 1250, 1255, 1262, 1263, 1266, 1271, 1276, 1277, 1277, 1278, 1283, 1297, 1301, 1325, 1330, 1356, 1398, 1400ms"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "koukun0120@gmail.com",
            "name": "Kazuki Yamada",
            "username": "yamadashy"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "959319230117821ea7fbd2b03ea484849f60c6fd",
          "message": "Merge pull request #1705 from yamadashy/docs/agent-rules-best-practices\n\ndocs(config): Restructure agent rules per Claude Code best practices",
          "timestamp": "2026-07-05T22:22:10+09:00",
          "tree_id": "41e0db34ec95323d110bcec4dc6b97ece2efca9b",
          "url": "https://github.com/yamadashy/repomix/commit/959319230117821ea7fbd2b03ea484849f60c6fd"
        },
        "date": 1783257814504,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "Repomix Pack (macOS)",
            "value": 507,
            "range": "±15",
            "unit": "ms",
            "extra": "Median of 30 runs\nQ1: 502ms, Q3: 517ms\nAll times: 481, 494, 495, 498, 499, 499, 501, 502, 503, 504, 504, 504, 505, 506, 506, 507, 508, 515, 516, 516, 516, 516, 517, 518, 522, 525, 527, 553, 578, 589ms"
          },
          {
            "name": "Repomix Pack (Linux)",
            "value": 875,
            "range": "±17",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 867ms, Q3: 884ms\nAll times: 846, 856, 857, 864, 865, 867, 868, 873, 874, 874, 875, 876, 877, 879, 879, 884, 888, 891, 922, 922ms"
          },
          {
            "name": "Repomix Pack (Windows)",
            "value": 1054,
            "range": "±13",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 1049ms, Q3: 1062ms\nAll times: 1033, 1046, 1046, 1048, 1048, 1049, 1049, 1051, 1052, 1053, 1054, 1055, 1056, 1057, 1058, 1062, 1065, 1071, 1074, 1079ms"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "koukun0120@gmail.com",
            "name": "Kazuki Yamada",
            "username": "yamadashy"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "9fabcb67035ecc73a6d7622f0938f7ac5f26b7e4",
          "message": "Merge pull request #1699 from yamadashy/renovate/root-non-major-dependencies\n\nfix(deps): update root non-major dependencies",
          "timestamp": "2026-07-05T22:40:06+09:00",
          "tree_id": "2c43e709d71463164d88c16f4f1e0fb4534e0b41",
          "url": "https://github.com/yamadashy/repomix/commit/9fabcb67035ecc73a6d7622f0938f7ac5f26b7e4"
        },
        "date": 1783258967974,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "Repomix Pack (macOS)",
            "value": 819,
            "range": "±100",
            "unit": "ms",
            "extra": "Median of 30 runs\nQ1: 783ms, Q3: 883ms\nAll times: 724, 737, 761, 767, 771, 773, 774, 783, 788, 792, 793, 808, 813, 815, 818, 819, 825, 826, 830, 840, 840, 877, 883, 890, 903, 909, 935, 954, 961, 988ms"
          },
          {
            "name": "Repomix Pack (Linux)",
            "value": 904,
            "range": "±27",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 894ms, Q3: 921ms\nAll times: 873, 874, 880, 887, 888, 894, 895, 896, 897, 902, 904, 906, 906, 908, 914, 921, 923, 926, 931, 1046ms"
          },
          {
            "name": "Repomix Pack (Windows)",
            "value": 1364,
            "range": "±75",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 1341ms, Q3: 1416ms\nAll times: 1302, 1311, 1314, 1318, 1325, 1341, 1348, 1352, 1353, 1363, 1364, 1370, 1370, 1379, 1388, 1416, 1435, 1463, 1521, 1534ms"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "koukun0120@gmail.com",
            "name": "Kazuki Yamada",
            "username": "yamadashy"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "ad1d80c98ee31b98a2f0db4db5dfb80ae5dd5202",
          "message": "Merge pull request #1701 from yamadashy/renovate/browser-non-major-dependencies\n\nchore(deps): update dependency @typescript/native-preview to ^7.0.0-dev.20260628.1",
          "timestamp": "2026-07-05T22:40:26+09:00",
          "tree_id": "695881816c4d25822ce18aa14c2fb7c8d46f4cd7",
          "url": "https://github.com/yamadashy/repomix/commit/ad1d80c98ee31b98a2f0db4db5dfb80ae5dd5202"
        },
        "date": 1783259072300,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "Repomix Pack (macOS)",
            "value": 840,
            "range": "±150",
            "unit": "ms",
            "extra": "Median of 30 runs\nQ1: 747ms, Q3: 897ms\nAll times: 568, 620, 642, 656, 668, 686, 690, 747, 750, 794, 795, 798, 801, 805, 820, 840, 854, 863, 868, 873, 877, 877, 897, 923, 927, 966, 997, 1027, 1072, 1152ms"
          },
          {
            "name": "Repomix Pack (Linux)",
            "value": 883,
            "range": "±34",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 875ms, Q3: 909ms\nAll times: 861, 866, 871, 873, 874, 875, 875, 876, 877, 880, 883, 890, 891, 892, 903, 909, 911, 911, 915, 917ms"
          },
          {
            "name": "Repomix Pack (Windows)",
            "value": 1244,
            "range": "±21",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 1231ms, Q3: 1252ms\nAll times: 1209, 1220, 1228, 1230, 1231, 1231, 1233, 1236, 1241, 1244, 1244, 1247, 1247, 1251, 1251, 1252, 1256, 1263, 1263, 1292ms"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "koukun0120@gmail.com",
            "name": "Kazuki Yamada",
            "username": "yamadashy"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "3260a29b728a4b49f48e4a5dc9c5d972b3a09784",
          "message": "Merge pull request #1709 from kongyo2/claude/repomix-refactor-analysis-vr7q20\n\nrefactor: Remove duplicate code found by similarity analysis",
          "timestamp": "2026-07-09T22:35:14+09:00",
          "tree_id": "8929fd3df5e0a4c596aa82cb74c6f5cef35638f6",
          "url": "https://github.com/yamadashy/repomix/commit/3260a29b728a4b49f48e4a5dc9c5d972b3a09784"
        },
        "date": 1783604225635,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "Repomix Pack (macOS)",
            "value": 568,
            "range": "±70",
            "unit": "ms",
            "extra": "Median of 30 runs\nQ1: 530ms, Q3: 600ms\nAll times: 482, 509, 510, 516, 522, 524, 525, 530, 530, 539, 545, 548, 553, 556, 562, 568, 570, 577, 578, 589, 598, 599, 600, 601, 622, 626, 637, 662, 815, 900ms"
          },
          {
            "name": "Repomix Pack (Linux)",
            "value": 857,
            "range": "±71",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 845ms, Q3: 916ms\nAll times: 836, 837, 841, 841, 841, 845, 845, 851, 855, 855, 857, 862, 865, 867, 883, 916, 970, 979, 993, 1014ms"
          },
          {
            "name": "Repomix Pack (Windows)",
            "value": 1226,
            "range": "±23",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 1222ms, Q3: 1245ms\nAll times: 1204, 1211, 1211, 1215, 1219, 1222, 1222, 1223, 1225, 1225, 1226, 1228, 1235, 1239, 1242, 1245, 1281, 1309, 1421, 1615ms"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "koukun0120@gmail.com",
            "name": "Kazuki Yamada",
            "username": "yamadashy"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "855217d4b93eff9949db858f0ea8286533b326ee",
          "message": "Merge pull request #1710 from serhiizghama/fix/token-count-tree-underscore-dirs\n\nfix(core): Count underscore-prefixed directories in token count tree",
          "timestamp": "2026-07-09T23:47:56+09:00",
          "tree_id": "2ee9326c87f4fe91cb6e772d9917ba85a1f88be0",
          "url": "https://github.com/yamadashy/repomix/commit/855217d4b93eff9949db858f0ea8286533b326ee"
        },
        "date": 1783608698904,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "Repomix Pack (macOS)",
            "value": 779,
            "range": "±140",
            "unit": "ms",
            "extra": "Median of 30 runs\nQ1: 695ms, Q3: 835ms\nAll times: 598, 619, 639, 639, 654, 667, 689, 695, 707, 709, 730, 730, 746, 748, 766, 779, 790, 792, 795, 801, 811, 817, 835, 842, 844, 881, 941, 982, 1062, 1083ms"
          },
          {
            "name": "Repomix Pack (Linux)",
            "value": 908,
            "range": "±23",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 894ms, Q3: 917ms\nAll times: 858, 889, 891, 892, 892, 894, 896, 897, 904, 908, 908, 909, 910, 910, 911, 917, 919, 922, 926, 939ms"
          },
          {
            "name": "Repomix Pack (Windows)",
            "value": 1165,
            "range": "±29",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 1156ms, Q3: 1185ms\nAll times: 1136, 1141, 1148, 1149, 1152, 1156, 1158, 1158, 1161, 1163, 1165, 1167, 1175, 1184, 1184, 1185, 1186, 1190, 1228, 1239ms"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "koukun0120@gmail.com",
            "name": "Kazuki Yamada",
            "username": "yamadashy"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "ab81efd8e7e99bc3ae3a897d89e0790e4c999f4f",
          "message": "Merge pull request #1711 from yamadashy/refactor/token-count-tree-typing\n\nrefactor(core): Use a discriminated node type for the token count tree",
          "timestamp": "2026-07-10T00:31:04+09:00",
          "tree_id": "04196f6bc36e5c76dfe9ee93e97446575d697fa5",
          "url": "https://github.com/yamadashy/repomix/commit/ab81efd8e7e99bc3ae3a897d89e0790e4c999f4f"
        },
        "date": 1783611251584,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "Repomix Pack (macOS)",
            "value": 1098,
            "range": "±273",
            "unit": "ms",
            "extra": "Median of 30 runs\nQ1: 944ms, Q3: 1217ms\nAll times: 755, 763, 773, 773, 777, 834, 935, 944, 948, 950, 971, 1025, 1025, 1063, 1091, 1098, 1124, 1150, 1168, 1190, 1194, 1215, 1217, 1217, 1242, 1306, 1309, 1384, 1414, 1414ms"
          },
          {
            "name": "Repomix Pack (Linux)",
            "value": 654,
            "range": "±17",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 649ms, Q3: 666ms\nAll times: 640, 643, 646, 647, 649, 649, 651, 651, 652, 653, 654, 654, 655, 658, 666, 666, 669, 671, 673, 673ms"
          },
          {
            "name": "Repomix Pack (Windows)",
            "value": 1187,
            "range": "±37",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 1171ms, Q3: 1208ms\nAll times: 1129, 1133, 1142, 1162, 1164, 1171, 1181, 1184, 1186, 1186, 1187, 1189, 1191, 1195, 1196, 1208, 1210, 1222, 1250, 1302ms"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "koukun0120@gmail.com",
            "name": "Kazuki Yamada",
            "username": "yamadashy"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "b4ffba053288a5d9fb344c0037d1e6a26d340210",
          "message": "Merge pull request #1713 from yamadashy/renovate/browser-non-major-dependencies\n\nchore(deps): update browser non-major dependencies",
          "timestamp": "2026-07-11T19:09:10+09:00",
          "tree_id": "c9fad175d9cbc7ef5264419bab822eebff5ce87d",
          "url": "https://github.com/yamadashy/repomix/commit/b4ffba053288a5d9fb344c0037d1e6a26d340210"
        },
        "date": 1783764669770,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "Repomix Pack (macOS)",
            "value": 909,
            "range": "±165",
            "unit": "ms",
            "extra": "Median of 30 runs\nQ1: 822ms, Q3: 987ms\nAll times: 732, 763, 792, 803, 806, 810, 821, 822, 841, 850, 878, 887, 892, 897, 907, 909, 911, 920, 945, 955, 981, 982, 987, 989, 994, 1034, 1048, 1057, 1090, 1220ms"
          },
          {
            "name": "Repomix Pack (Linux)",
            "value": 641,
            "range": "±9",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 637ms, Q3: 646ms\nAll times: 628, 632, 632, 633, 635, 637, 638, 639, 639, 640, 641, 642, 643, 644, 646, 646, 648, 649, 652, 657ms"
          },
          {
            "name": "Repomix Pack (Windows)",
            "value": 1205,
            "range": "±45",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 1196ms, Q3: 1241ms\nAll times: 1185, 1187, 1187, 1189, 1189, 1196, 1200, 1201, 1202, 1205, 1205, 1216, 1220, 1229, 1233, 1241, 1242, 1248, 1353, 1354ms"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "koukun0120@gmail.com",
            "name": "Kazuki Yamada",
            "username": "yamadashy"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "5edc73c6f1656c7137f56af783c3e14293a5382e",
          "message": "Merge pull request #1715 from yamadashy/renovate/root-non-major-dependencies\n\nfix(deps): update root non-major dependencies",
          "timestamp": "2026-07-11T19:09:16+09:00",
          "tree_id": "c60c010f51fe6d7e5358f4b3d405814fa04bdf40",
          "url": "https://github.com/yamadashy/repomix/commit/5edc73c6f1656c7137f56af783c3e14293a5382e"
        },
        "date": 1783764793584,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "Repomix Pack (macOS)",
            "value": 526,
            "range": "±40",
            "unit": "ms",
            "extra": "Median of 30 runs\nQ1: 514ms, Q3: 554ms\nAll times: 500, 501, 503, 505, 505, 506, 510, 514, 517, 517, 517, 517, 518, 520, 520, 526, 526, 529, 532, 533, 538, 544, 554, 562, 563, 603, 673, 674, 858, 864ms"
          },
          {
            "name": "Repomix Pack (Linux)",
            "value": 827,
            "range": "±25",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 819ms, Q3: 844ms\nAll times: 810, 812, 813, 814, 817, 819, 819, 821, 825, 827, 827, 829, 830, 838, 840, 844, 845, 845, 845, 863ms"
          },
          {
            "name": "Repomix Pack (Windows)",
            "value": 1260,
            "range": "±22",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 1254ms, Q3: 1276ms\nAll times: 1239, 1243, 1247, 1251, 1252, 1254, 1254, 1258, 1258, 1259, 1260, 1261, 1261, 1265, 1273, 1276, 1278, 1280, 1287, 1301ms"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "koukun0120@gmail.com",
            "name": "Kazuki Yamada",
            "username": "yamadashy"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "babe80e6cf1825f05b962022df13c6546623bfcf",
          "message": "Merge pull request #1712 from serhiizghama/fix/tree-sort-posix-separator\n\nfix(core): split file paths on the POSIX separator so the tree doesn't collapse on Windows",
          "timestamp": "2026-07-11T20:40:57+09:00",
          "tree_id": "b037d61e67268064b92de1fd202a075cb04cef1d",
          "url": "https://github.com/yamadashy/repomix/commit/babe80e6cf1825f05b962022df13c6546623bfcf"
        },
        "date": 1783770178157,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "Repomix Pack (macOS)",
            "value": 805,
            "range": "±215",
            "unit": "ms",
            "extra": "Median of 30 runs\nQ1: 660ms, Q3: 875ms\nAll times: 567, 581, 599, 621, 629, 637, 652, 660, 669, 681, 706, 716, 726, 766, 786, 805, 822, 828, 846, 853, 861, 863, 875, 884, 889, 907, 921, 944, 983, 1034ms"
          },
          {
            "name": "Repomix Pack (Linux)",
            "value": 871,
            "range": "±17",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 864ms, Q3: 881ms\nAll times: 849, 856, 862, 862, 863, 864, 864, 866, 867, 867, 871, 872, 877, 879, 880, 881, 889, 890, 902, 941ms"
          },
          {
            "name": "Repomix Pack (Windows)",
            "value": 1241,
            "range": "±233",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 1221ms, Q3: 1454ms\nAll times: 1189, 1193, 1193, 1200, 1201, 1221, 1227, 1233, 1234, 1235, 1241, 1243, 1259, 1267, 1297, 1454, 1463, 1503, 1531, 1534ms"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "koukun0120@gmail.com",
            "name": "Kazuki Yamada",
            "username": "yamadashy"
          },
          "committer": {
            "email": "koukun0120@gmail.com",
            "name": "Kazuki Yamada",
            "username": "yamadashy"
          },
          "distinct": true,
          "id": "0747096087e69c5b94e82393a2ce085132f55b79",
          "message": "1.16.1",
          "timestamp": "2026-07-11T21:00:15+09:00",
          "tree_id": "022b3fed11277241df7dcd921fb2b00ae3d4c795",
          "url": "https://github.com/yamadashy/repomix/commit/0747096087e69c5b94e82393a2ce085132f55b79"
        },
        "date": 1783771435631,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "Repomix Pack (macOS)",
            "value": 801,
            "range": "±216",
            "unit": "ms",
            "extra": "Median of 30 runs\nQ1: 726ms, Q3: 942ms\nAll times: 596, 602, 644, 645, 653, 686, 697, 726, 727, 740, 755, 771, 781, 790, 792, 801, 803, 808, 893, 909, 918, 936, 942, 956, 968, 983, 1000, 1104, 1129, 1185ms"
          },
          {
            "name": "Repomix Pack (Linux)",
            "value": 661,
            "range": "±20",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 650ms, Q3: 670ms\nAll times: 633, 637, 638, 639, 641, 650, 650, 653, 655, 661, 661, 663, 668, 668, 670, 670, 674, 682, 686, 732ms"
          },
          {
            "name": "Repomix Pack (Windows)",
            "value": 933,
            "range": "±17",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 926ms, Q3: 943ms\nAll times: 912, 913, 922, 923, 924, 926, 926, 926, 927, 930, 933, 935, 936, 938, 938, 943, 944, 946, 951, 962ms"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "koukun0120@gmail.com",
            "name": "Kazuki Yamada",
            "username": "yamadashy"
          },
          "committer": {
            "email": "koukun0120@gmail.com",
            "name": "Kazuki Yamada",
            "username": "yamadashy"
          },
          "distinct": true,
          "id": "912bd733df35caa5fd9fa120a5c32b5545264827",
          "message": "chore(deps): Bump Node to 24.15.0 and npm to 12.0.1\n\nThe npm-publish workflow runs `npm install -g npm@latest`, which now resolves\nto npm@12.0.1 and requires Node `^22.22.2 || ^24.15.0 || >=26.0.0`. The pinned\nNode 24.14.0 is just below that floor, so the publish job failed on EBADENGINE.\n\nBump the pinned Node to 24.15.0 to satisfy the latest npm, and align the local\nnpm pin with the version the publish job installs.\n\nCo-Authored-By: Claude Opus 4.8 (1M context) <noreply@anthropic.com>",
          "timestamp": "2026-07-11T21:16:56+09:00",
          "tree_id": "b5a8f5f76deb16a6b2e3508a77d3e40597c74a2e",
          "url": "https://github.com/yamadashy/repomix/commit/912bd733df35caa5fd9fa120a5c32b5545264827"
        },
        "date": 1783772892806,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "Repomix Pack (macOS)",
            "value": 490,
            "range": "±16",
            "unit": "ms",
            "extra": "Median of 30 runs\nQ1: 485ms, Q3: 501ms\nAll times: 474, 476, 478, 482, 482, 484, 484, 485, 487, 488, 488, 488, 489, 489, 489, 490, 494, 495, 496, 497, 497, 498, 501, 501, 508, 513, 527, 528, 561, 635ms"
          },
          {
            "name": "Repomix Pack (Linux)",
            "value": 848,
            "range": "±14",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 839ms, Q3: 853ms\nAll times: 832, 832, 835, 836, 837, 839, 840, 843, 843, 846, 848, 849, 850, 851, 852, 853, 856, 864, 878, 894ms"
          },
          {
            "name": "Repomix Pack (Windows)",
            "value": 1186,
            "range": "±21",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 1181ms, Q3: 1202ms\nAll times: 1168, 1173, 1174, 1177, 1180, 1181, 1181, 1182, 1182, 1182, 1186, 1189, 1189, 1190, 1190, 1202, 1202, 1203, 1211, 1232ms"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "koukun0120@gmail.com",
            "name": "Kazuki Yamada",
            "username": "yamadashy"
          },
          "committer": {
            "email": "koukun0120@gmail.com",
            "name": "Kazuki Yamada",
            "username": "yamadashy"
          },
          "distinct": true,
          "id": "4747b66b660d6213382afb8b5aad3b25233024ca",
          "message": "docs(release): Add v1.16.1 release notes",
          "timestamp": "2026-07-11T21:39:17+09:00",
          "tree_id": "e226ae6ef7fd7031433f56e075b8911c4eba08b9",
          "url": "https://github.com/yamadashy/repomix/commit/4747b66b660d6213382afb8b5aad3b25233024ca"
        },
        "date": 1783773655812,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "Repomix Pack (macOS)",
            "value": 687,
            "range": "±127",
            "unit": "ms",
            "extra": "Median of 30 runs\nQ1: 620ms, Q3: 747ms\nAll times: 552, 561, 582, 584, 586, 605, 607, 620, 621, 625, 639, 667, 670, 683, 686, 687, 707, 719, 730, 739, 741, 744, 747, 754, 770, 795, 823, 829, 858, 913ms"
          },
          {
            "name": "Repomix Pack (Linux)",
            "value": 828,
            "range": "±19",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 820ms, Q3: 839ms\nAll times: 804, 812, 815, 817, 818, 820, 821, 822, 826, 828, 828, 831, 832, 832, 834, 839, 840, 842, 852, 901ms"
          },
          {
            "name": "Repomix Pack (Windows)",
            "value": 1188,
            "range": "±15",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 1181ms, Q3: 1196ms\nAll times: 1160, 1168, 1168, 1169, 1174, 1181, 1181, 1182, 1184, 1185, 1188, 1190, 1190, 1190, 1190, 1196, 1196, 1200, 1201, 1245ms"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "koukun0120@gmail.com",
            "name": "Kazuki Yamada",
            "username": "yamadashy"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "9a9aa42d6af06e4047efb0f19b24fcde88eb608a",
          "message": "Merge pull request #1718 from yamadashy/improve/website-a11y-contrast\n\nfix(website): Improve accessibility contrast and add main landmark",
          "timestamp": "2026-07-12T00:14:30+09:00",
          "tree_id": "2fc038955aa549e37b3eaef847aeaae9f934c17d",
          "url": "https://github.com/yamadashy/repomix/commit/9a9aa42d6af06e4047efb0f19b24fcde88eb608a"
        },
        "date": 1783782977502,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "Repomix Pack (macOS)",
            "value": 506,
            "range": "±19",
            "unit": "ms",
            "extra": "Median of 30 runs\nQ1: 500ms, Q3: 519ms\nAll times: 483, 484, 488, 488, 495, 496, 497, 500, 500, 503, 504, 504, 505, 506, 506, 506, 508, 509, 511, 515, 516, 518, 519, 531, 533, 545, 556, 590, 657, 691ms"
          },
          {
            "name": "Repomix Pack (Linux)",
            "value": 905,
            "range": "±26",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 890ms, Q3: 916ms\nAll times: 873, 883, 886, 887, 888, 890, 890, 891, 896, 900, 905, 905, 906, 911, 913, 916, 918, 919, 924, 932ms"
          },
          {
            "name": "Repomix Pack (Windows)",
            "value": 1132,
            "range": "±20",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 1118ms, Q3: 1138ms\nAll times: 1095, 1104, 1110, 1113, 1115, 1118, 1119, 1120, 1121, 1128, 1132, 1133, 1135, 1136, 1137, 1138, 1139, 1144, 1173, 1175ms"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "koukun0120@gmail.com",
            "name": "Kazuki Yamada",
            "username": "yamadashy"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "144f8d8e1fc68956a0d6179af007ffdcefbc95ee",
          "message": "Merge pull request #1719 from yamadashy/feat/mcp-output-patterns\n\nfeat(mcp): Expose output.patterns via pack tools",
          "timestamp": "2026-07-12T13:23:17+09:00",
          "tree_id": "4467ead4b74a140c75d46645235b7f349cbd79fc",
          "url": "https://github.com/yamadashy/repomix/commit/144f8d8e1fc68956a0d6179af007ffdcefbc95ee"
        },
        "date": 1783830324232,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "Repomix Pack (macOS)",
            "value": 786,
            "range": "±63",
            "unit": "ms",
            "extra": "Median of 30 runs\nQ1: 752ms, Q3: 815ms\nAll times: 570, 673, 684, 707, 710, 720, 744, 752, 754, 757, 767, 768, 778, 780, 785, 786, 793, 795, 799, 800, 807, 811, 815, 817, 820, 852, 871, 889, 902, 915ms"
          },
          {
            "name": "Repomix Pack (Linux)",
            "value": 899,
            "range": "±46",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 886ms, Q3: 932ms\nAll times: 875, 876, 878, 880, 883, 886, 887, 888, 888, 890, 899, 908, 912, 920, 924, 932, 973, 985, 1017, 1172ms"
          },
          {
            "name": "Repomix Pack (Windows)",
            "value": 1199,
            "range": "±28",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 1183ms, Q3: 1211ms\nAll times: 1168, 1168, 1179, 1180, 1182, 1183, 1186, 1189, 1194, 1197, 1199, 1200, 1201, 1202, 1204, 1211, 1218, 1224, 1246, 1371ms"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "koukun0120@gmail.com",
            "name": "Kazuki Yamada",
            "username": "yamadashy"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "41018c763f5efedfe02b971291aebf63236a0d65",
          "message": "Merge pull request #1720 from yamadashy/feat/file-processors-933\n\nfeat(core): Support custom file processors with external commands",
          "timestamp": "2026-07-13T00:49:23+09:00",
          "tree_id": "a5220b459aa855b8cc2d204f4e1ee507b985228c",
          "url": "https://github.com/yamadashy/repomix/commit/41018c763f5efedfe02b971291aebf63236a0d65"
        },
        "date": 1783871460588,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "Repomix Pack (macOS)",
            "value": 508,
            "range": "±61",
            "unit": "ms",
            "extra": "Median of 30 runs\nQ1: 490ms, Q3: 551ms\nAll times: 467, 473, 480, 482, 484, 487, 487, 490, 491, 494, 495, 495, 497, 505, 507, 508, 508, 513, 514, 517, 531, 536, 551, 567, 592, 605, 636, 664, 666, 667ms"
          },
          {
            "name": "Repomix Pack (Linux)",
            "value": 940,
            "range": "±16",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 929ms, Q3: 945ms\nAll times: 912, 917, 920, 923, 925, 929, 932, 935, 937, 940, 940, 942, 942, 942, 943, 945, 950, 967, 999, 1084ms"
          },
          {
            "name": "Repomix Pack (Windows)",
            "value": 1139,
            "range": "±24",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 1129ms, Q3: 1153ms\nAll times: 1118, 1121, 1124, 1126, 1127, 1129, 1132, 1134, 1137, 1138, 1139, 1140, 1141, 1147, 1151, 1153, 1154, 1159, 1163, 1167ms"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "koukun0120@gmail.com",
            "name": "Kazuki Yamada",
            "username": "yamadashy"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "aa88eacfddb0a6092232390598c0545a470045bd",
          "message": "Merge pull request #1721 from yamadashy/renovate/browser-non-major-dependencies\n\nchore(deps): update dependency @typescript/native-preview to ^7.0.0-dev.20260705.1",
          "timestamp": "2026-07-13T00:54:31+09:00",
          "tree_id": "c3d8589668a7fb09a9dc5c812c8f9fc2aa9987ce",
          "url": "https://github.com/yamadashy/repomix/commit/aa88eacfddb0a6092232390598c0545a470045bd"
        },
        "date": 1783871778670,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "Repomix Pack (macOS)",
            "value": 527,
            "range": "±55",
            "unit": "ms",
            "extra": "Median of 30 runs\nQ1: 508ms, Q3: 563ms\nAll times: 495, 496, 500, 500, 502, 504, 505, 508, 510, 512, 516, 517, 522, 525, 526, 527, 537, 537, 538, 556, 557, 558, 563, 573, 578, 600, 600, 608, 625, 633ms"
          },
          {
            "name": "Repomix Pack (Linux)",
            "value": 663,
            "range": "±16",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 658ms, Q3: 674ms\nAll times: 647, 650, 652, 655, 657, 658, 660, 661, 661, 661, 663, 664, 667, 672, 673, 674, 675, 679, 685, 699ms"
          },
          {
            "name": "Repomix Pack (Windows)",
            "value": 1168,
            "range": "±43",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 1159ms, Q3: 1202ms\nAll times: 1139, 1152, 1154, 1154, 1159, 1159, 1163, 1164, 1167, 1168, 1168, 1173, 1179, 1180, 1186, 1202, 1259, 1332, 1499, 1512ms"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "koukun0120@gmail.com",
            "name": "Kazuki Yamada",
            "username": "yamadashy"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "0f2e7954f8f2973405391728b27b6c12fcfdf165",
          "message": "Merge pull request #1722 from yamadashy/renovate/root-non-major-dependencies\n\nchore(deps): update dependency @typescript/native-preview to ^7.0.0-dev.20260705.1",
          "timestamp": "2026-07-13T00:54:34+09:00",
          "tree_id": "743194fdb2db65b21bcd27fc1444028a12602732",
          "url": "https://github.com/yamadashy/repomix/commit/0f2e7954f8f2973405391728b27b6c12fcfdf165"
        },
        "date": 1783871900414,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "Repomix Pack (macOS)",
            "value": 779,
            "range": "±101",
            "unit": "ms",
            "extra": "Median of 30 runs\nQ1: 731ms, Q3: 832ms\nAll times: 577, 599, 652, 707, 709, 718, 728, 731, 737, 740, 761, 771, 774, 775, 776, 779, 791, 794, 795, 798, 827, 831, 832, 845, 846, 870, 876, 991, 1016, 1174ms"
          },
          {
            "name": "Repomix Pack (Linux)",
            "value": 876,
            "range": "±20",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 866ms, Q3: 886ms\nAll times: 851, 859, 862, 864, 865, 866, 868, 871, 873, 874, 876, 881, 882, 884, 885, 886, 894, 904, 946, 1004ms"
          },
          {
            "name": "Repomix Pack (Windows)",
            "value": 1250,
            "range": "±39",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 1233ms, Q3: 1272ms\nAll times: 1216, 1218, 1221, 1222, 1222, 1233, 1240, 1241, 1244, 1245, 1250, 1254, 1255, 1255, 1262, 1272, 1274, 1274, 1277, 1319ms"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "koukun0120@gmail.com",
            "name": "Kazuki Yamada",
            "username": "yamadashy"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "a5577d5718b1e88940b71d17fe9842ea45382a3a",
          "message": "Merge pull request #1725 from serhiizghama/fix-files-false-json\n\nfix(output): Widen Markdown fence so git diffs can't break it",
          "timestamp": "2026-07-16T00:31:04+09:00",
          "tree_id": "423e9674870813f860676fa9713ea18cd382b1ea",
          "url": "https://github.com/yamadashy/repomix/commit/a5577d5718b1e88940b71d17fe9842ea45382a3a"
        },
        "date": 1784129691913,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "Repomix Pack (macOS)",
            "value": 791,
            "range": "±106",
            "unit": "ms",
            "extra": "Median of 30 runs\nQ1: 702ms, Q3: 808ms\nAll times: 631, 637, 639, 651, 653, 696, 701, 702, 703, 707, 724, 760, 773, 776, 788, 791, 795, 798, 800, 803, 805, 808, 808, 826, 842, 860, 879, 884, 915, 965ms"
          },
          {
            "name": "Repomix Pack (Linux)",
            "value": 927,
            "range": "±36",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 913ms, Q3: 949ms\nAll times: 897, 901, 906, 909, 912, 913, 918, 919, 921, 924, 927, 938, 940, 943, 948, 949, 950, 954, 957, 961ms"
          },
          {
            "name": "Repomix Pack (Windows)",
            "value": 941,
            "range": "±88",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 929ms, Q3: 1017ms\nAll times: 890, 909, 916, 928, 928, 929, 931, 933, 936, 938, 941, 942, 946, 950, 961, 1017, 1023, 1044, 1195, 1288ms"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "koukun0120@gmail.com",
            "name": "Kazuki Yamada",
            "username": "yamadashy"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "e982a79f71087f95650bef11cf350b4665b14fb4",
          "message": "Merge pull request #1728 from yamadashy/renovate/browser-non-major-dependencies\n\nchore(deps): update browser non-major dependencies",
          "timestamp": "2026-07-18T14:52:56+09:00",
          "tree_id": "da711d5c90e3f1ebfdc04474719c8a629c4d08c3",
          "url": "https://github.com/yamadashy/repomix/commit/e982a79f71087f95650bef11cf350b4665b14fb4"
        },
        "date": 1784354072971,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "Repomix Pack (macOS)",
            "value": 580,
            "range": "±71",
            "unit": "ms",
            "extra": "Median of 30 runs\nQ1: 549ms, Q3: 620ms\nAll times: 493, 498, 517, 534, 540, 545, 546, 549, 558, 561, 563, 566, 570, 573, 575, 580, 589, 591, 596, 599, 599, 614, 620, 637, 644, 645, 679, 681, 686, 708ms"
          },
          {
            "name": "Repomix Pack (Linux)",
            "value": 838,
            "range": "±22",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 832ms, Q3: 854ms\nAll times: 820, 822, 827, 827, 832, 832, 833, 835, 836, 836, 838, 842, 850, 851, 852, 854, 855, 856, 861, 895ms"
          },
          {
            "name": "Repomix Pack (Windows)",
            "value": 1156,
            "range": "±15",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 1150ms, Q3: 1165ms\nAll times: 1134, 1136, 1139, 1146, 1147, 1150, 1151, 1154, 1156, 1156, 1156, 1158, 1159, 1159, 1160, 1165, 1168, 1173, 1179, 1236ms"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "koukun0120@gmail.com",
            "name": "Kazuki Yamada",
            "username": "yamadashy"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "85ba28d95ae99b3a95078718a2e69cfed024e8c2",
          "message": "Merge pull request #1729 from yamadashy/renovate/scripts-non-major-dependencies\n\nchore(deps): update dependency @types/node to ^24.13.3",
          "timestamp": "2026-07-18T14:54:21+09:00",
          "tree_id": "cdb2235202c4062e3808c6dca8beec84ab9b8356",
          "url": "https://github.com/yamadashy/repomix/commit/85ba28d95ae99b3a95078718a2e69cfed024e8c2"
        },
        "date": 1784354269847,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "Repomix Pack (macOS)",
            "value": 909,
            "range": "±361",
            "unit": "ms",
            "extra": "Median of 30 runs\nQ1: 625ms, Q3: 986ms\nAll times: 580, 587, 596, 605, 606, 610, 613, 625, 667, 724, 823, 866, 867, 874, 902, 909, 912, 913, 928, 971, 980, 983, 986, 1004, 1010, 1014, 1053, 1057, 1057, 1109ms"
          },
          {
            "name": "Repomix Pack (Linux)",
            "value": 897,
            "range": "±36",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 884ms, Q3: 920ms\nAll times: 862, 867, 874, 880, 881, 884, 884, 891, 896, 897, 897, 898, 898, 901, 916, 920, 921, 922, 929, 965ms"
          },
          {
            "name": "Repomix Pack (Windows)",
            "value": 965,
            "range": "±24",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 959ms, Q3: 983ms\nAll times: 940, 944, 948, 955, 956, 959, 960, 962, 963, 964, 965, 965, 965, 975, 978, 983, 990, 994, 1066, 1183ms"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "koukun0120@gmail.com",
            "name": "Kazuki Yamada",
            "username": "yamadashy"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "7dfef17f051f4d1c13c047bc4f265a6c2f0b1ca9",
          "message": "Merge pull request #1732 from yamadashy/renovate/github-actions-non-major-dependencies\n\nchore(deps): update github-actions non-major dependencies",
          "timestamp": "2026-07-18T14:59:07+09:00",
          "tree_id": "5968ee60f87410adc014d5113772936eb79cbd3b",
          "url": "https://github.com/yamadashy/repomix/commit/7dfef17f051f4d1c13c047bc4f265a6c2f0b1ca9"
        },
        "date": 1784354535056,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "Repomix Pack (macOS)",
            "value": 894,
            "range": "±78",
            "unit": "ms",
            "extra": "Median of 30 runs\nQ1: 844ms, Q3: 922ms\nAll times: 754, 791, 817, 829, 832, 837, 838, 844, 855, 866, 867, 873, 875, 876, 878, 894, 903, 906, 910, 912, 915, 921, 922, 955, 965, 987, 1003, 1023, 1093, 1389ms"
          },
          {
            "name": "Repomix Pack (Linux)",
            "value": 917,
            "range": "±15",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 909ms, Q3: 924ms\nAll times: 894, 894, 896, 906, 907, 909, 910, 915, 916, 916, 917, 917, 918, 919, 919, 924, 924, 929, 933, 950ms"
          },
          {
            "name": "Repomix Pack (Windows)",
            "value": 1267,
            "range": "±21",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 1261ms, Q3: 1282ms\nAll times: 1233, 1243, 1258, 1259, 1260, 1261, 1265, 1266, 1266, 1267, 1267, 1267, 1268, 1273, 1275, 1282, 1283, 1297, 1301, 1309ms"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "koukun0120@gmail.com",
            "name": "Kazuki Yamada",
            "username": "yamadashy"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "1b18df00317ec6427d45ecdba2e7266b19aceb08",
          "message": "Merge pull request #1733 from yamadashy/renovate/root-non-major-dependencies\n\nfix(deps): update root non-major dependencies",
          "timestamp": "2026-07-18T15:00:01+09:00",
          "tree_id": "ea13c437d256ab9764b9e1e4a27d81f7025605c0",
          "url": "https://github.com/yamadashy/repomix/commit/1b18df00317ec6427d45ecdba2e7266b19aceb08"
        },
        "date": 1784354684257,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "Repomix Pack (macOS)",
            "value": 549,
            "range": "±51",
            "unit": "ms",
            "extra": "Median of 30 runs\nQ1: 541ms, Q3: 592ms\nAll times: 528, 529, 529, 530, 531, 538, 540, 541, 542, 543, 544, 545, 546, 549, 549, 549, 550, 554, 562, 575, 580, 591, 592, 592, 602, 635, 682, 694, 720, 731ms"
          },
          {
            "name": "Repomix Pack (Linux)",
            "value": 898,
            "range": "±95",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 884ms, Q3: 979ms\nAll times: 858, 860, 863, 866, 872, 884, 887, 888, 889, 898, 898, 898, 901, 903, 935, 979, 995, 1001, 1007, 1082ms"
          },
          {
            "name": "Repomix Pack (Windows)",
            "value": 939,
            "range": "±19",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 932ms, Q3: 951ms\nAll times: 925, 925, 927, 930, 931, 932, 932, 932, 934, 938, 939, 942, 944, 946, 951, 951, 951, 953, 956, 1010ms"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "koukun0120@gmail.com",
            "name": "Kazuki Yamada",
            "username": "yamadashy"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "fd7bf4d08c8991e7adb586afc51b62e63511e331",
          "message": "Merge pull request #1736 from yamadashy/chore/renovate-no-pr-limits\n\nchore(renovate): Remove PR creation rate limits",
          "timestamp": "2026-07-18T16:09:54+09:00",
          "tree_id": "fc828160976d8c32fc037c902d9541adf4a394de",
          "url": "https://github.com/yamadashy/repomix/commit/fd7bf4d08c8991e7adb586afc51b62e63511e331"
        },
        "date": 1784358717354,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "Repomix Pack (macOS)",
            "value": 996,
            "range": "±140",
            "unit": "ms",
            "extra": "Median of 30 runs\nQ1: 900ms, Q3: 1040ms\nAll times: 666, 716, 749, 808, 851, 856, 894, 900, 942, 950, 957, 965, 970, 983, 990, 996, 1005, 1009, 1023, 1024, 1028, 1033, 1040, 1068, 1087, 1091, 1138, 1162, 1235, 1238ms"
          },
          {
            "name": "Repomix Pack (Linux)",
            "value": 935,
            "range": "±22",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 921ms, Q3: 943ms\nAll times: 902, 915, 918, 919, 920, 921, 923, 925, 927, 928, 935, 935, 935, 936, 939, 943, 947, 950, 955, 965ms"
          },
          {
            "name": "Repomix Pack (Windows)",
            "value": 1250,
            "range": "±51",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 1230ms, Q3: 1281ms\nAll times: 1182, 1202, 1212, 1216, 1222, 1230, 1231, 1236, 1241, 1247, 1250, 1251, 1255, 1259, 1260, 1281, 1292, 1293, 1329, 1361ms"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "koukun0120@gmail.com",
            "name": "Kazuki Yamada",
            "username": "yamadashy"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "ca6d8783b43220770947d258940fc8ea016a1d58",
          "message": "Merge pull request #1735 from yamadashy/renovate/major-browser-major-dependencies\n\nchore(deps): update dependency typescript to v7",
          "timestamp": "2026-07-18T16:20:11+09:00",
          "tree_id": "6303200469e40b56e5e00bc1ddcdad510fd1f08c",
          "url": "https://github.com/yamadashy/repomix/commit/ca6d8783b43220770947d258940fc8ea016a1d58"
        },
        "date": 1784359311828,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "Repomix Pack (macOS)",
            "value": 861,
            "range": "±147",
            "unit": "ms",
            "extra": "Median of 30 runs\nQ1: 755ms, Q3: 902ms\nAll times: 625, 665, 682, 692, 707, 716, 725, 755, 756, 761, 785, 831, 836, 840, 853, 861, 865, 868, 871, 884, 891, 899, 902, 912, 923, 929, 951, 978, 982, 1061ms"
          },
          {
            "name": "Repomix Pack (Linux)",
            "value": 927,
            "range": "±19",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 919ms, Q3: 938ms\nAll times: 895, 903, 907, 908, 911, 919, 919, 920, 921, 926, 927, 932, 933, 934, 936, 938, 940, 956, 957, 1022ms"
          },
          {
            "name": "Repomix Pack (Windows)",
            "value": 1058,
            "range": "±13",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 1049ms, Q3: 1062ms\nAll times: 1033, 1042, 1046, 1048, 1049, 1049, 1051, 1052, 1057, 1057, 1058, 1059, 1059, 1061, 1061, 1062, 1076, 1117, 1192, 1387ms"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "koukun0120@gmail.com",
            "name": "Kazuki Yamada",
            "username": "yamadashy"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "ae499c7e57bd499d5652fb6bcbfe40223b5d6838",
          "message": "Merge pull request #1738 from yamadashy/renovate/major-scripts-major-dependencies\n\nchore(deps): update dependency typescript to v7",
          "timestamp": "2026-07-18T16:20:35+09:00",
          "tree_id": "035015d70c5e5b70a10e9b0feb914e98d4808d74",
          "url": "https://github.com/yamadashy/repomix/commit/ae499c7e57bd499d5652fb6bcbfe40223b5d6838"
        },
        "date": 1784359422255,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "Repomix Pack (macOS)",
            "value": 529,
            "range": "±66",
            "unit": "ms",
            "extra": "Median of 30 runs\nQ1: 501ms, Q3: 567ms\nAll times: 488, 491, 491, 496, 496, 497, 501, 501, 503, 503, 504, 504, 507, 514, 529, 529, 532, 541, 546, 550, 550, 552, 567, 569, 571, 571, 573, 591, 611, 673ms"
          },
          {
            "name": "Repomix Pack (Linux)",
            "value": 875,
            "range": "±58",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 867ms, Q3: 925ms\nAll times: 848, 852, 859, 861, 862, 867, 869, 871, 873, 874, 875, 878, 880, 886, 897, 925, 991, 993, 1006, 1023ms"
          },
          {
            "name": "Repomix Pack (Windows)",
            "value": 1284,
            "range": "±17",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 1272ms, Q3: 1289ms\nAll times: 1261, 1264, 1266, 1270, 1271, 1272, 1273, 1273, 1277, 1280, 1284, 1285, 1286, 1286, 1288, 1289, 1294, 1301, 1303, 1311ms"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "koukun0120@gmail.com",
            "name": "Kazuki Yamada",
            "username": "yamadashy"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "aeda77636fdd3732b4f8cefa6c43e45917048b5f",
          "message": "Merge pull request #1741 from yamadashy/chore/drop-ts-native-preview\n\nchore(deps): Replace @typescript/native-preview with TypeScript 7 for typechecking",
          "timestamp": "2026-07-19T00:01:11+09:00",
          "tree_id": "8df0bf40d5d98f86160550289733ce3a312baea7",
          "url": "https://github.com/yamadashy/repomix/commit/aeda77636fdd3732b4f8cefa6c43e45917048b5f"
        },
        "date": 1784386981290,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "Repomix Pack (macOS)",
            "value": 539,
            "range": "±50",
            "unit": "ms",
            "extra": "Median of 30 runs\nQ1: 513ms, Q3: 563ms\nAll times: 501, 508, 509, 510, 510, 510, 511, 513, 514, 518, 520, 521, 523, 533, 533, 539, 540, 540, 541, 542, 543, 545, 563, 568, 570, 598, 612, 621, 648, 699ms"
          },
          {
            "name": "Repomix Pack (Linux)",
            "value": 954,
            "range": "±79",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 944ms, Q3: 1023ms\nAll times: 908, 919, 927, 929, 940, 944, 947, 948, 949, 952, 954, 955, 958, 962, 971, 1023, 1078, 1086, 1093, 1101ms"
          },
          {
            "name": "Repomix Pack (Windows)",
            "value": 1148,
            "range": "±19",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 1139ms, Q3: 1158ms\nAll times: 1120, 1123, 1128, 1136, 1138, 1139, 1142, 1143, 1144, 1146, 1148, 1150, 1150, 1152, 1155, 1158, 1160, 1160, 1177, 1189ms"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "koukun0120@gmail.com",
            "name": "Kazuki Yamada",
            "username": "yamadashy"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "610f3424a5e8b42b812387e39d234fa0522a5482",
          "message": "Merge pull request #1742 from yamadashy/renovate/root-non-major-dependencies\n\nfix(deps): update dependency fast-xml-builder to ^1.3.0",
          "timestamp": "2026-07-19T00:02:15+09:00",
          "tree_id": "5fb4ad2988df59bcf83dd0b75eb6b5aceb8332b4",
          "url": "https://github.com/yamadashy/repomix/commit/610f3424a5e8b42b812387e39d234fa0522a5482"
        },
        "date": 1784387090450,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "Repomix Pack (macOS)",
            "value": 727,
            "range": "±289",
            "unit": "ms",
            "extra": "Median of 30 runs\nQ1: 600ms, Q3: 889ms\nAll times: 507, 513, 527, 549, 573, 589, 597, 600, 602, 610, 625, 650, 671, 701, 722, 727, 743, 760, 768, 780, 808, 850, 889, 936, 936, 952, 1024, 1109, 1138, 1217ms"
          },
          {
            "name": "Repomix Pack (Linux)",
            "value": 908,
            "range": "±26",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 901ms, Q3: 927ms\nAll times: 886, 891, 891, 892, 898, 901, 906, 906, 907, 908, 908, 915, 919, 919, 924, 927, 943, 946, 963, 998ms"
          },
          {
            "name": "Repomix Pack (Windows)",
            "value": 1256,
            "range": "±21",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 1248ms, Q3: 1269ms\nAll times: 1216, 1216, 1232, 1238, 1244, 1248, 1252, 1253, 1255, 1255, 1256, 1256, 1256, 1260, 1261, 1269, 1326, 1382, 1393, 1646ms"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "koukun0120@gmail.com",
            "name": "Kazuki Yamada",
            "username": "yamadashy"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "2418bd05ccfbd6c39594854ab12695513afafba9",
          "message": "Merge pull request #1726 from ShiroKSH/fix/skip-remote-migration\n\nfix(cli): Skip migrations for untrusted remote repos",
          "timestamp": "2026-07-19T00:21:24+09:00",
          "tree_id": "bd63c87bf7a93c3638f3b92c8e872e7e2a959dbf",
          "url": "https://github.com/yamadashy/repomix/commit/2418bd05ccfbd6c39594854ab12695513afafba9"
        },
        "date": 1784388195672,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "Repomix Pack (macOS)",
            "value": 741,
            "range": "±150",
            "unit": "ms",
            "extra": "Median of 30 runs\nQ1: 648ms, Q3: 798ms\nAll times: 584, 586, 588, 595, 611, 616, 644, 648, 662, 683, 684, 685, 691, 695, 723, 741, 757, 758, 761, 777, 784, 798, 798, 808, 817, 821, 824, 873, 981, 1059ms"
          },
          {
            "name": "Repomix Pack (Linux)",
            "value": 895,
            "range": "±26",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 879ms, Q3: 905ms\nAll times: 852, 863, 867, 876, 877, 879, 886, 890, 892, 894, 895, 898, 899, 900, 903, 905, 906, 910, 910, 963ms"
          },
          {
            "name": "Repomix Pack (Windows)",
            "value": 1281,
            "range": "±29",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 1269ms, Q3: 1298ms\nAll times: 1262, 1264, 1267, 1267, 1268, 1269, 1274, 1277, 1278, 1279, 1281, 1281, 1282, 1287, 1294, 1298, 1304, 1317, 1318, 1378ms"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "koukun0120@gmail.com",
            "name": "Kazuki Yamada",
            "username": "yamadashy"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "3ea663b60b573f805da0e3296189803e3ddc67aa",
          "message": "Merge pull request #1744 from yamadashy/renovate/root-non-major-dependencies\n\nfix(deps): update dependency tar to ^7.5.20",
          "timestamp": "2026-07-19T16:08:14+09:00",
          "tree_id": "ff2ae9c41c9c22fc42f061e1cd7d787700796ae5",
          "url": "https://github.com/yamadashy/repomix/commit/3ea663b60b573f805da0e3296189803e3ddc67aa"
        },
        "date": 1784445012001,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "Repomix Pack (macOS)",
            "value": 632,
            "range": "±243",
            "unit": "ms",
            "extra": "Median of 30 runs\nQ1: 530ms, Q3: 773ms\nAll times: 510, 512, 513, 517, 521, 526, 530, 530, 531, 536, 537, 540, 546, 593, 625, 632, 639, 646, 664, 681, 728, 764, 773, 810, 819, 838, 904, 964, 979, 1144ms"
          },
          {
            "name": "Repomix Pack (Linux)",
            "value": 915,
            "range": "±24",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 910ms, Q3: 934ms\nAll times: 901, 905, 906, 907, 907, 910, 911, 912, 913, 914, 915, 918, 919, 925, 932, 934, 935, 936, 937, 981ms"
          },
          {
            "name": "Repomix Pack (Windows)",
            "value": 1206,
            "range": "±42",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 1196ms, Q3: 1238ms\nAll times: 1188, 1189, 1192, 1193, 1194, 1196, 1197, 1199, 1200, 1201, 1206, 1208, 1211, 1211, 1213, 1238, 1245, 1285, 1292, 1312ms"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "koukun0120@gmail.com",
            "name": "Kazuki Yamada",
            "username": "yamadashy"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "9af14295398c4a390a3997ba717306ca289a6770",
          "message": "Merge pull request #1724 from serhiizghama/fix/split-output-subdivide-large-dir\n\nfix(core): subdivide oversized directories when splitting output",
          "timestamp": "2026-07-19T16:11:27+09:00",
          "tree_id": "92aa5291c24ee570b19775a8e6bf68ba2e48116f",
          "url": "https://github.com/yamadashy/repomix/commit/9af14295398c4a390a3997ba717306ca289a6770"
        },
        "date": 1784445212868,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "Repomix Pack (macOS)",
            "value": 570,
            "range": "±60",
            "unit": "ms",
            "extra": "Median of 30 runs\nQ1: 544ms, Q3: 604ms\nAll times: 524, 527, 528, 529, 536, 538, 540, 544, 544, 546, 547, 548, 551, 555, 557, 570, 579, 580, 590, 591, 601, 603, 604, 608, 608, 630, 661, 683, 722, 905ms"
          },
          {
            "name": "Repomix Pack (Linux)",
            "value": 927,
            "range": "±20",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 915ms, Q3: 935ms\nAll times: 899, 900, 905, 910, 913, 915, 919, 920, 922, 923, 927, 928, 929, 931, 933, 935, 939, 961, 992, 1273ms"
          },
          {
            "name": "Repomix Pack (Windows)",
            "value": 1182,
            "range": "±51",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 1155ms, Q3: 1206ms\nAll times: 1139, 1139, 1141, 1143, 1155, 1155, 1168, 1176, 1177, 1180, 1182, 1183, 1189, 1192, 1199, 1206, 1211, 1225, 1295, 1336ms"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "koukun0120@gmail.com",
            "name": "Kazuki Yamada",
            "username": "yamadashy"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "44457c890236440bc683e9e5d84499a0a4911550",
          "message": "Merge pull request #1727 from serhiizghama/fix/markdown-language-hint-subdir-filenames\n\nfix(output): Resolve Markdown language hint for extensionless filenames in subdirectories",
          "timestamp": "2026-07-20T00:52:15+09:00",
          "tree_id": "04d8c59fae0fb4dd84ecaba66ca03d0b7157780b",
          "url": "https://github.com/yamadashy/repomix/commit/44457c890236440bc683e9e5d84499a0a4911550"
        },
        "date": 1784476438948,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "Repomix Pack (macOS)",
            "value": 528,
            "range": "±33",
            "unit": "ms",
            "extra": "Median of 30 runs\nQ1: 521ms, Q3: 554ms\nAll times: 511, 514, 514, 515, 515, 520, 520, 521, 523, 523, 524, 525, 526, 526, 527, 528, 528, 530, 532, 535, 547, 553, 554, 566, 574, 585, 606, 628, 643, 662ms"
          },
          {
            "name": "Repomix Pack (Linux)",
            "value": 854,
            "range": "±29",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 841ms, Q3: 870ms\nAll times: 823, 829, 833, 837, 841, 841, 843, 845, 847, 848, 854, 855, 863, 866, 867, 870, 871, 880, 882, 887ms"
          },
          {
            "name": "Repomix Pack (Windows)",
            "value": 1238,
            "range": "±15",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 1229ms, Q3: 1244ms\nAll times: 1215, 1216, 1220, 1225, 1227, 1229, 1230, 1232, 1235, 1235, 1238, 1239, 1240, 1242, 1242, 1244, 1248, 1249, 1250, 1259ms"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "koukun0120@gmail.com",
            "name": "Kazuki Yamada",
            "username": "yamadashy"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "32e5b607b91da5a05755ac4804c64efd7eb56c69",
          "message": "Merge pull request #1747 from yamadashy/feat/remote-trust-config-prompt\n\nfeat(cli): Confirm before trusting a remote repository's config",
          "timestamp": "2026-07-21T23:44:37+09:00",
          "tree_id": "31e38f97e0c6d0b2ad3822773fced6f7f79bb1c8",
          "url": "https://github.com/yamadashy/repomix/commit/32e5b607b91da5a05755ac4804c64efd7eb56c69"
        },
        "date": 1784645192234,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "Repomix Pack (macOS)",
            "value": 878,
            "range": "±133",
            "unit": "ms",
            "extra": "Median of 30 runs\nQ1: 811ms, Q3: 944ms\nAll times: 759, 777, 788, 802, 806, 806, 808, 811, 821, 822, 824, 842, 855, 859, 871, 878, 898, 904, 908, 924, 927, 934, 944, 956, 970, 1004, 1019, 1045, 1125, 1216ms"
          },
          {
            "name": "Repomix Pack (Linux)",
            "value": 882,
            "range": "±27",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 869ms, Q3: 896ms\nAll times: 863, 863, 868, 868, 868, 869, 870, 874, 877, 878, 882, 884, 884, 889, 891, 896, 897, 900, 904, 908ms"
          },
          {
            "name": "Repomix Pack (Windows)",
            "value": 1190,
            "range": "±24",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 1183ms, Q3: 1207ms\nAll times: 1149, 1158, 1164, 1165, 1170, 1183, 1186, 1186, 1188, 1190, 1190, 1191, 1194, 1194, 1206, 1207, 1213, 1214, 1294, 1390ms"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "koukun0120@gmail.com",
            "name": "Kazuki Yamada",
            "username": "yamadashy"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "2b7dfc6528bf7a1b5ad3db624a781d3f84378105",
          "message": "Merge pull request #1748 from serhiizghama/fix/output-ignore-posix-separators\n\nfix(core): normalize output file path to POSIX separators before ignoring",
          "timestamp": "2026-07-22T00:14:38+09:00",
          "tree_id": "c657f9355d206cee757694e9f6ce6720f010dd6a",
          "url": "https://github.com/yamadashy/repomix/commit/2b7dfc6528bf7a1b5ad3db624a781d3f84378105"
        },
        "date": 1784646969180,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "Repomix Pack (macOS)",
            "value": 915,
            "range": "±380",
            "unit": "ms",
            "extra": "Median of 30 runs\nQ1: 636ms, Q3: 1016ms\nAll times: 590, 597, 607, 617, 629, 629, 631, 636, 638, 691, 823, 830, 831, 831, 870, 915, 924, 975, 1001, 1013, 1014, 1014, 1016, 1019, 1020, 1039, 1051, 1059, 1067, 1078ms"
          },
          {
            "name": "Repomix Pack (Linux)",
            "value": 911,
            "range": "±88",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 903ms, Q3: 991ms\nAll times: 886, 892, 902, 902, 903, 903, 905, 905, 907, 908, 911, 912, 917, 918, 930, 991, 1018, 1021, 1027, 1108ms"
          },
          {
            "name": "Repomix Pack (Windows)",
            "value": 1197,
            "range": "±24",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 1185ms, Q3: 1209ms\nAll times: 1169, 1174, 1177, 1179, 1182, 1185, 1191, 1192, 1194, 1196, 1197, 1202, 1203, 1207, 1209, 1209, 1209, 1211, 1216, 1219ms"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "koukun0120@gmail.com",
            "name": "Kazuki Yamada",
            "username": "yamadashy"
          },
          "committer": {
            "email": "koukun0120@gmail.com",
            "name": "Kazuki Yamada",
            "username": "yamadashy"
          },
          "distinct": true,
          "id": "9cfeac741dd6d788ea232f50c28c410d32120377",
          "message": "1.17.0",
          "timestamp": "2026-07-22T00:18:45+09:00",
          "tree_id": "4544f3a8c540bd5bdd7b2a0d542aac9843b07858",
          "url": "https://github.com/yamadashy/repomix/commit/9cfeac741dd6d788ea232f50c28c410d32120377"
        },
        "date": 1784647260251,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "Repomix Pack (macOS)",
            "value": 999,
            "range": "±73",
            "unit": "ms",
            "extra": "Median of 30 runs\nQ1: 958ms, Q3: 1031ms\nAll times: 871, 872, 899, 901, 946, 946, 957, 958, 961, 965, 975, 982, 988, 988, 999, 999, 1001, 1002, 1007, 1009, 1014, 1028, 1031, 1036, 1046, 1077, 1096, 1131, 1136, 1138ms"
          },
          {
            "name": "Repomix Pack (Linux)",
            "value": 846,
            "range": "±37",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 831ms, Q3: 868ms\nAll times: 827, 828, 829, 829, 829, 831, 835, 843, 843, 844, 846, 846, 847, 849, 855, 868, 942, 954, 986, 1009ms"
          },
          {
            "name": "Repomix Pack (Windows)",
            "value": 1128,
            "range": "±21",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 1119ms, Q3: 1140ms\nAll times: 1112, 1113, 1115, 1116, 1117, 1119, 1122, 1125, 1125, 1126, 1128, 1129, 1130, 1137, 1138, 1140, 1140, 1157, 1160, 1180ms"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "koukun0120@gmail.com",
            "name": "Kazuki Yamada",
            "username": "yamadashy"
          },
          "committer": {
            "email": "koukun0120@gmail.com",
            "name": "Kazuki Yamada",
            "username": "yamadashy"
          },
          "distinct": true,
          "id": "440e3279812ce48766645eb51de27e7d4ed17008",
          "message": "docs(release): Add v1.17.0 release notes\n\nCo-Authored-By: Claude Opus 4.8 <noreply@anthropic.com>",
          "timestamp": "2026-07-22T00:23:43+09:00",
          "tree_id": "01ed92b80ddce8c1143235a1691cf3e6c76aad9d",
          "url": "https://github.com/yamadashy/repomix/commit/440e3279812ce48766645eb51de27e7d4ed17008"
        },
        "date": 1784647517611,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "Repomix Pack (macOS)",
            "value": 655,
            "range": "±107",
            "unit": "ms",
            "extra": "Median of 30 runs\nQ1: 598ms, Q3: 705ms\nAll times: 538, 550, 558, 564, 565, 568, 575, 598, 605, 612, 622, 627, 631, 642, 643, 655, 663, 676, 680, 687, 696, 704, 705, 726, 732, 769, 823, 986, 1056, 1093ms"
          },
          {
            "name": "Repomix Pack (Linux)",
            "value": 859,
            "range": "±70",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 836ms, Q3: 906ms\nAll times: 817, 827, 828, 832, 833, 836, 839, 848, 849, 852, 859, 860, 861, 863, 877, 906, 965, 987, 995, 1006ms"
          },
          {
            "name": "Repomix Pack (Windows)",
            "value": 1072,
            "range": "±20",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 1069ms, Q3: 1089ms\nAll times: 1060, 1062, 1066, 1066, 1067, 1069, 1069, 1069, 1069, 1070, 1072, 1077, 1081, 1081, 1088, 1089, 1089, 1110, 1111, 1130ms"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "koukun0120@gmail.com",
            "name": "Kazuki Yamada",
            "username": "yamadashy"
          },
          "committer": {
            "email": "koukun0120@gmail.com",
            "name": "Kazuki Yamada",
            "username": "yamadashy"
          },
          "distinct": true,
          "id": "e2ca68c87b54edc178bc4643e71719a7ab987f8a",
          "message": "docs: Polish v1.17.0 release notes\n\nEditorial pass on the already-published notes: drop an unverifiable\n\"most real projects\" claim, clarify why outputPatterns matters for\nremote repos, add the MCP docs link, split the Markdown-fix PR numbers\nonto their bullets, and reword the processors default-deny line.\n\nCo-Authored-By: Claude Opus 4.8 <noreply@anthropic.com>",
          "timestamp": "2026-07-22T22:41:50+09:00",
          "tree_id": "ea03969e937f99b5686dc311a901339dc4b971e0",
          "url": "https://github.com/yamadashy/repomix/commit/e2ca68c87b54edc178bc4643e71719a7ab987f8a"
        },
        "date": 1784727841039,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "Repomix Pack (macOS)",
            "value": 964,
            "range": "±249",
            "unit": "ms",
            "extra": "Median of 30 runs\nQ1: 854ms, Q3: 1103ms\nAll times: 744, 773, 782, 805, 817, 824, 829, 854, 855, 880, 902, 905, 912, 922, 925, 964, 968, 990, 994, 997, 1016, 1081, 1103, 1110, 1137, 1240, 1249, 1264, 1314, 1348ms"
          },
          {
            "name": "Repomix Pack (Linux)",
            "value": 903,
            "range": "±19",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 894ms, Q3: 913ms\nAll times: 863, 869, 888, 890, 891, 894, 894, 895, 897, 903, 903, 907, 909, 911, 912, 913, 914, 927, 1005, 1083ms"
          },
          {
            "name": "Repomix Pack (Windows)",
            "value": 1305,
            "range": "±27",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 1291ms, Q3: 1318ms\nAll times: 1277, 1280, 1287, 1287, 1289, 1291, 1299, 1301, 1302, 1305, 1305, 1309, 1309, 1312, 1313, 1318, 1326, 1328, 1336, 1336ms"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "koukun0120@gmail.com",
            "name": "Kazuki Yamada",
            "username": "yamadashy"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "a531ba10b5864fdaf869920ed7adf2936c66c6f7",
          "message": "Merge pull request #1751 from yamadashy/dependabot/npm_and_yarn/npm_and_yarn-fd42e96030\n\nchore(deps): bump the npm_and_yarn group across 2 directories with 2 updates",
          "timestamp": "2026-07-25T08:07:10+09:00",
          "tree_id": "31c12e30ab23c7015d23a62d8c0079d4103b27de",
          "url": "https://github.com/yamadashy/repomix/commit/a531ba10b5864fdaf869920ed7adf2936c66c6f7"
        },
        "date": 1784934552991,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "Repomix Pack (macOS)",
            "value": 573,
            "range": "±64",
            "unit": "ms",
            "extra": "Median of 30 runs\nQ1: 529ms, Q3: 593ms\nAll times: 517, 519, 520, 527, 527, 528, 528, 529, 533, 534, 537, 542, 558, 571, 572, 573, 577, 579, 580, 583, 584, 589, 593, 621, 635, 642, 676, 689, 690, 892ms"
          },
          {
            "name": "Repomix Pack (Linux)",
            "value": 944,
            "range": "±40",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 926ms, Q3: 966ms\nAll times: 901, 904, 911, 913, 924, 926, 927, 941, 943, 944, 944, 949, 951, 952, 955, 966, 978, 1020, 1034, 1095ms"
          },
          {
            "name": "Repomix Pack (Windows)",
            "value": 1253,
            "range": "±15",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 1248ms, Q3: 1263ms\nAll times: 1231, 1234, 1242, 1245, 1246, 1248, 1251, 1252, 1252, 1253, 1253, 1254, 1256, 1257, 1262, 1263, 1264, 1268, 1279, 1310ms"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "koukun0120@gmail.com",
            "name": "Kazuki Yamada",
            "username": "yamadashy"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "0ae3ff5bdeada7fe30ed46d514cfced802fdc18c",
          "message": "Merge pull request #1756 from yamadashy/dependabot/npm_and_yarn/npm_and_yarn-6af146bd13\n\nchore(deps): bump the npm_and_yarn group across 3 directories with 7 updates",
          "timestamp": "2026-07-25T08:13:26+09:00",
          "tree_id": "491073c5712acd045c1cd573c65a1a2ce2194e40",
          "url": "https://github.com/yamadashy/repomix/commit/0ae3ff5bdeada7fe30ed46d514cfced802fdc18c"
        },
        "date": 1784934940954,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "Repomix Pack (macOS)",
            "value": 588,
            "range": "±100",
            "unit": "ms",
            "extra": "Median of 30 runs\nQ1: 563ms, Q3: 663ms\nAll times: 517, 531, 541, 542, 551, 552, 556, 563, 569, 570, 575, 580, 582, 582, 584, 588, 602, 605, 625, 631, 642, 647, 663, 672, 679, 719, 733, 746, 753, 767ms"
          },
          {
            "name": "Repomix Pack (Linux)",
            "value": 651,
            "range": "±58",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 634ms, Q3: 692ms\nAll times: 614, 621, 622, 627, 627, 634, 643, 644, 648, 648, 651, 658, 661, 662, 685, 692, 725, 749, 754, 768ms"
          },
          {
            "name": "Repomix Pack (Windows)",
            "value": 756,
            "range": "±23",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 749ms, Q3: 772ms\nAll times: 736, 741, 741, 743, 746, 749, 750, 750, 753, 753, 756, 756, 759, 762, 770, 772, 774, 783, 797, 901ms"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "koukun0120@gmail.com",
            "name": "Kazuki Yamada",
            "username": "yamadashy"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "b68d3b337bbd39fe7e3b1827fd6ed435bbd4e093",
          "message": "Merge pull request #1757 from yamadashy/renovate/browser-non-major-dependencies\n\nchore(deps): update dependency tsx to ^4.23.1",
          "timestamp": "2026-07-25T11:14:22+09:00",
          "tree_id": "b4748adea0aea5672ea9d48c1aa8e831a26ea6a7",
          "url": "https://github.com/yamadashy/repomix/commit/b68d3b337bbd39fe7e3b1827fd6ed435bbd4e093"
        },
        "date": 1784945761362,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "Repomix Pack (macOS)",
            "value": 1039,
            "range": "±170",
            "unit": "ms",
            "extra": "Median of 30 runs\nQ1: 960ms, Q3: 1130ms\nAll times: 858, 880, 919, 919, 929, 945, 957, 960, 964, 979, 994, 1010, 1012, 1022, 1039, 1039, 1041, 1047, 1097, 1108, 1116, 1121, 1130, 1153, 1172, 1180, 1226, 1242, 1271, 1613ms"
          },
          {
            "name": "Repomix Pack (Linux)",
            "value": 954,
            "range": "±31",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 927ms, Q3: 958ms\nAll times: 909, 919, 921, 921, 924, 927, 928, 941, 941, 946, 954, 956, 956, 956, 956, 958, 967, 985, 991, 996ms"
          },
          {
            "name": "Repomix Pack (Windows)",
            "value": 1130,
            "range": "±21",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 1119ms, Q3: 1140ms\nAll times: 1094, 1105, 1114, 1117, 1118, 1119, 1124, 1126, 1126, 1127, 1130, 1132, 1134, 1134, 1139, 1140, 1142, 1142, 1173, 1199ms"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "koukun0120@gmail.com",
            "name": "Kazuki Yamada",
            "username": "yamadashy"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "96dd7919131b310f1c6709008b63ba25c95e7170",
          "message": "Merge pull request #1760 from yamadashy/renovate/github-actions-non-major-dependencies\n\nchore(deps): update github-actions non-major dependencies",
          "timestamp": "2026-07-25T11:19:35+09:00",
          "tree_id": "3431e25c93d5ab637d27469069a74afc556be5e5",
          "url": "https://github.com/yamadashy/repomix/commit/96dd7919131b310f1c6709008b63ba25c95e7170"
        },
        "date": 1784946112015,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "Repomix Pack (macOS)",
            "value": 675,
            "range": "±222",
            "unit": "ms",
            "extra": "Median of 30 runs\nQ1: 599ms, Q3: 821ms\nAll times: 532, 561, 574, 577, 578, 585, 595, 599, 606, 614, 621, 635, 636, 643, 648, 675, 679, 693, 736, 779, 790, 790, 821, 824, 828, 833, 862, 877, 897, 1132ms"
          },
          {
            "name": "Repomix Pack (Linux)",
            "value": 891,
            "range": "±30",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 877ms, Q3: 907ms\nAll times: 854, 858, 859, 866, 872, 877, 879, 881, 885, 890, 891, 893, 899, 901, 907, 907, 913, 925, 961, 977ms"
          },
          {
            "name": "Repomix Pack (Windows)",
            "value": 927,
            "range": "±17",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 914ms, Q3: 931ms\nAll times: 895, 907, 908, 910, 913, 914, 918, 922, 926, 927, 927, 928, 929, 930, 930, 931, 933, 945, 946, 1020ms"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "koukun0120@gmail.com",
            "name": "Kazuki Yamada",
            "username": "yamadashy"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "73d30591592743fcfa0d13578960768184abacbb",
          "message": "Merge pull request #1758 from yamadashy/renovate/root-non-major-dependencies\n\nfix(deps): update root non-major dependencies",
          "timestamp": "2026-07-25T11:21:53+09:00",
          "tree_id": "11ff469e5ad1cffd1888408e42083f964e45ab9b",
          "url": "https://github.com/yamadashy/repomix/commit/73d30591592743fcfa0d13578960768184abacbb"
        },
        "date": 1784946277075,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "Repomix Pack (macOS)",
            "value": 547,
            "range": "±29",
            "unit": "ms",
            "extra": "Median of 30 runs\nQ1: 536ms, Q3: 565ms\nAll times: 502, 509, 511, 513, 532, 533, 535, 536, 536, 538, 541, 543, 543, 546, 546, 547, 550, 551, 553, 556, 561, 563, 565, 568, 568, 569, 571, 579, 619, 624ms"
          },
          {
            "name": "Repomix Pack (Linux)",
            "value": 907,
            "range": "±18",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 893ms, Q3: 911ms\nAll times: 879, 884, 885, 886, 890, 893, 896, 903, 903, 905, 907, 908, 908, 908, 909, 911, 912, 918, 928, 1012ms"
          },
          {
            "name": "Repomix Pack (Windows)",
            "value": 1284,
            "range": "±34",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 1272ms, Q3: 1306ms\nAll times: 1251, 1256, 1258, 1260, 1270, 1272, 1273, 1280, 1280, 1281, 1284, 1285, 1289, 1290, 1304, 1306, 1309, 1309, 1312, 1328ms"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "koukun0120@gmail.com",
            "name": "Kazuki Yamada",
            "username": "yamadashy"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "f0968929bc1cfd8aee61b89682b95e684d6e2c27",
          "message": "Merge pull request #1761 from yamadashy/renovate/major-github-actions-major-dependencies\n\nchore(deps): update actions/setup-node action to v7",
          "timestamp": "2026-07-25T11:29:00+09:00",
          "tree_id": "d5bc1586ec5031069eb810bb1fc3e3564917b4dc",
          "url": "https://github.com/yamadashy/repomix/commit/f0968929bc1cfd8aee61b89682b95e684d6e2c27"
        },
        "date": 1784946690355,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "Repomix Pack (macOS)",
            "value": 598,
            "range": "±144",
            "unit": "ms",
            "extra": "Median of 30 runs\nQ1: 575ms, Q3: 719ms\nAll times: 544, 546, 554, 560, 560, 572, 572, 575, 579, 580, 582, 585, 586, 587, 591, 598, 601, 606, 628, 629, 640, 682, 719, 723, 724, 771, 782, 849, 857, 879ms"
          },
          {
            "name": "Repomix Pack (Linux)",
            "value": 701,
            "range": "±32",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 691ms, Q3: 723ms\nAll times: 679, 685, 687, 687, 690, 691, 692, 693, 693, 695, 701, 702, 710, 713, 713, 723, 725, 775, 777, 781ms"
          },
          {
            "name": "Repomix Pack (Windows)",
            "value": 1151,
            "range": "±30",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 1144ms, Q3: 1174ms\nAll times: 1125, 1126, 1128, 1142, 1143, 1144, 1144, 1145, 1147, 1149, 1151, 1154, 1157, 1160, 1166, 1174, 1174, 1174, 1182, 1204ms"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "koukun0120@gmail.com",
            "name": "Kazuki Yamada",
            "username": "yamadashy"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "b921db74351fd9185897a641a8f39c0b82de7fcb",
          "message": "Merge pull request #1763 from yamadashy/renovate/github-actions-non-major-dependencies\n\nchore(deps): update anthropics/claude-code-action action to v1.0.178",
          "timestamp": "2026-07-26T16:51:54+09:00",
          "tree_id": "2f91e0f2b062477275c0204b77d7f9674b94df37",
          "url": "https://github.com/yamadashy/repomix/commit/b921db74351fd9185897a641a8f39c0b82de7fcb"
        },
        "date": 1785052507794,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "Repomix Pack (macOS)",
            "value": 821,
            "range": "±87",
            "unit": "ms",
            "extra": "Median of 30 runs\nQ1: 795ms, Q3: 882ms\nAll times: 753, 759, 768, 771, 772, 772, 788, 795, 797, 798, 799, 800, 802, 814, 815, 821, 822, 834, 838, 838, 859, 876, 882, 895, 904, 905, 914, 916, 923, 931ms"
          },
          {
            "name": "Repomix Pack (Linux)",
            "value": 868,
            "range": "±28",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 854ms, Q3: 882ms\nAll times: 840, 844, 851, 851, 851, 854, 854, 856, 861, 868, 868, 870, 870, 880, 881, 882, 882, 884, 896, 934ms"
          },
          {
            "name": "Repomix Pack (Windows)",
            "value": 1284,
            "range": "±22",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 1275ms, Q3: 1297ms\nAll times: 1259, 1264, 1265, 1270, 1270, 1275, 1279, 1280, 1280, 1281, 1284, 1289, 1292, 1296, 1296, 1297, 1357, 1384, 1511, 1666ms"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "koukun0120@gmail.com",
            "name": "Kazuki Yamada",
            "username": "yamadashy"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "b061ae7ed7e275e2c87ade032e0092c83653cfe4",
          "message": "Merge pull request #1767 from yamadashy/renovate/root-non-major-dependencies\n\nfix(deps): update root non-major dependencies",
          "timestamp": "2026-08-01T13:45:32+09:00",
          "tree_id": "180c39235c39196421231b58a5486f9382b2a621",
          "url": "https://github.com/yamadashy/repomix/commit/b061ae7ed7e275e2c87ade032e0092c83653cfe4"
        },
        "date": 1785559657754,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "Repomix Pack (macOS)",
            "value": 601,
            "range": "±51",
            "unit": "ms",
            "extra": "Median of 30 runs\nQ1: 573ms, Q3: 624ms\nAll times: 543, 547, 554, 558, 559, 561, 567, 573, 576, 583, 585, 586, 587, 588, 594, 601, 603, 606, 619, 621, 623, 623, 624, 626, 634, 648, 649, 676, 676, 824ms"
          },
          {
            "name": "Repomix Pack (Linux)",
            "value": 984,
            "range": "±98",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 972ms, Q3: 1070ms\nAll times: 944, 962, 962, 963, 965, 972, 972, 977, 977, 981, 984, 985, 986, 1005, 1022, 1070, 1087, 1113, 1118, 1124ms"
          },
          {
            "name": "Repomix Pack (Windows)",
            "value": 1331,
            "range": "±26",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 1322ms, Q3: 1348ms\nAll times: 1311, 1312, 1317, 1321, 1321, 1322, 1326, 1329, 1330, 1330, 1331, 1342, 1344, 1347, 1348, 1348, 1351, 1352, 1354, 1359ms"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "koukun0120@gmail.com",
            "name": "Kazuki Yamada",
            "username": "yamadashy"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "1c52e487306a9a4da99bacb0b4bf34164af5fe48",
          "message": "Merge pull request #1766 from yamadashy/renovate/github-actions-non-major-dependencies\n\nchore(deps): update github-actions non-major dependencies",
          "timestamp": "2026-08-01T13:47:48+09:00",
          "tree_id": "dfeae15628454432693c0780a5158bec3c83e01c",
          "url": "https://github.com/yamadashy/repomix/commit/1c52e487306a9a4da99bacb0b4bf34164af5fe48"
        },
        "date": 1785559806521,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "Repomix Pack (macOS)",
            "value": 551,
            "range": "±28",
            "unit": "ms",
            "extra": "Median of 30 runs\nQ1: 538ms, Q3: 566ms\nAll times: 529, 531, 532, 534, 534, 535, 535, 538, 538, 540, 544, 545, 545, 547, 548, 551, 552, 553, 559, 560, 563, 565, 566, 574, 576, 580, 581, 627, 629, 637ms"
          },
          {
            "name": "Repomix Pack (Linux)",
            "value": 918,
            "range": "±60",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 896ms, Q3: 956ms\nAll times: 873, 878, 880, 887, 893, 896, 902, 910, 912, 912, 918, 937, 939, 943, 948, 956, 962, 971, 1036, 1071ms"
          },
          {
            "name": "Repomix Pack (Windows)",
            "value": 1234,
            "range": "±25",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 1221ms, Q3: 1246ms\nAll times: 1189, 1192, 1203, 1205, 1208, 1221, 1226, 1230, 1232, 1232, 1234, 1236, 1241, 1242, 1242, 1246, 1250, 1254, 1263, 1264ms"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "koukun0120@gmail.com",
            "name": "Kazuki Yamada",
            "username": "yamadashy"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "3e3dcb5b838fc141ca0620e94615b3a1281ec79b",
          "message": "Merge pull request #1753 from zenitechcs/feat/mcp-sandbox\n\nfeat(mcp): Add --sandbox to confine the MCP server to a directory",
          "timestamp": "2026-08-02T00:07:57+09:00",
          "tree_id": "a2c52d1bb16a5763bd5323a55f03111126ecb3e9",
          "url": "https://github.com/yamadashy/repomix/commit/3e3dcb5b838fc141ca0620e94615b3a1281ec79b"
        },
        "date": 1785596998948,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "Repomix Pack (macOS)",
            "value": 552,
            "range": "±21",
            "unit": "ms",
            "extra": "Median of 30 runs\nQ1: 543ms, Q3: 564ms\nAll times: 517, 532, 533, 536, 539, 539, 540, 543, 545, 545, 546, 550, 550, 550, 551, 552, 552, 555, 557, 558, 561, 563, 564, 575, 582, 588, 606, 618, 620, 655ms"
          },
          {
            "name": "Repomix Pack (Linux)",
            "value": 880,
            "range": "±21",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 868ms, Q3: 889ms\nAll times: 860, 862, 862, 866, 867, 868, 874, 876, 876, 877, 880, 885, 886, 889, 889, 889, 899, 927, 994, 1030ms"
          },
          {
            "name": "Repomix Pack (Windows)",
            "value": 1145,
            "range": "±77",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 1133ms, Q3: 1210ms\nAll times: 1120, 1126, 1128, 1130, 1131, 1133, 1137, 1140, 1141, 1143, 1145, 1148, 1192, 1194, 1202, 1210, 1229, 1241, 1282, 1318ms"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "koukun0120@gmail.com",
            "name": "Kazuki Yamada",
            "username": "yamadashy"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "44437378d809084a5f264234f588d6b301457858",
          "message": "Merge pull request #1769 from yamadashy/fix/mcp-sandbox-symlink-escape\n\nfix(mcp): Close a symlink escape in the sandbox pack confinement",
          "timestamp": "2026-08-02T02:00:40+09:00",
          "tree_id": "45fa0dc1503bd205d4e404509b8904bfe59f2402",
          "url": "https://github.com/yamadashy/repomix/commit/44437378d809084a5f264234f588d6b301457858"
        },
        "date": 1785603723594,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "Repomix Pack (macOS)",
            "value": 578,
            "range": "±46",
            "unit": "ms",
            "extra": "Median of 30 runs\nQ1: 566ms, Q3: 612ms\nAll times: 558, 560, 560, 561, 561, 562, 562, 566, 566, 566, 568, 569, 569, 574, 578, 578, 581, 586, 587, 593, 597, 597, 612, 615, 616, 623, 624, 639, 679, 703ms"
          },
          {
            "name": "Repomix Pack (Linux)",
            "value": 727,
            "range": "±100",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 712ms, Q3: 812ms\nAll times: 692, 703, 706, 708, 709, 712, 715, 716, 719, 726, 727, 733, 751, 774, 775, 812, 829, 839, 847, 851ms"
          },
          {
            "name": "Repomix Pack (Windows)",
            "value": 1010,
            "range": "±24",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 995ms, Q3: 1019ms\nAll times: 965, 969, 982, 985, 988, 995, 997, 998, 998, 1004, 1010, 1010, 1013, 1015, 1016, 1019, 1020, 1024, 1027, 1032ms"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "koukun0120@gmail.com",
            "name": "Kazuki Yamada",
            "username": "yamadashy"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "2bab3165b882e0678bd36d870163f30e3136aa44",
          "message": "Merge commit from fork\n\nfix(security): Redact credentials embedded in repository URLs before logging",
          "timestamp": "2026-08-05T00:17:25+09:00",
          "tree_id": "0f2269ecba0f8c88e4cb99832097bae1701940a3",
          "url": "https://github.com/yamadashy/repomix/commit/2bab3165b882e0678bd36d870163f30e3136aa44"
        },
        "date": 1785856748695,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "Repomix Pack (macOS)",
            "value": 696,
            "range": "±160",
            "unit": "ms",
            "extra": "Median of 30 runs\nQ1: 632ms, Q3: 792ms\nAll times: 556, 570, 572, 594, 600, 620, 621, 632, 635, 642, 651, 658, 660, 669, 680, 696, 707, 741, 747, 748, 756, 771, 792, 799, 822, 826, 826, 840, 913, 930ms"
          },
          {
            "name": "Repomix Pack (Linux)",
            "value": 934,
            "range": "±35",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 924ms, Q3: 959ms\nAll times: 904, 906, 906, 911, 921, 924, 926, 932, 933, 934, 934, 936, 938, 940, 942, 959, 1032, 1056, 1062, 1063ms"
          },
          {
            "name": "Repomix Pack (Windows)",
            "value": 1308,
            "range": "±27",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 1299ms, Q3: 1326ms\nAll times: 1287, 1290, 1293, 1297, 1298, 1299, 1302, 1306, 1307, 1307, 1308, 1309, 1310, 1314, 1317, 1326, 1336, 1341, 1342, 1359ms"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "koukun0120@gmail.com",
            "name": "Kazuki Yamada",
            "username": "yamadashy"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "dcbe195e58787e44f86e8d93336a668a6e30148b",
          "message": "Merge commit from fork\n\nfix(mcp): Make the file tools sandbox-only and stop overstating protections",
          "timestamp": "2026-08-05T00:20:31+09:00",
          "tree_id": "f02a51bf360303dadcab4670b0fd763fd31ecec8",
          "url": "https://github.com/yamadashy/repomix/commit/dcbe195e58787e44f86e8d93336a668a6e30148b"
        },
        "date": 1785856956919,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "Repomix Pack (macOS)",
            "value": 876,
            "range": "±82",
            "unit": "ms",
            "extra": "Median of 30 runs\nQ1: 847ms, Q3: 929ms\nAll times: 763, 786, 787, 793, 807, 841, 843, 847, 851, 858, 867, 870, 873, 873, 874, 876, 878, 888, 902, 904, 908, 911, 929, 939, 940, 976, 986, 1022, 1025, 1201ms"
          },
          {
            "name": "Repomix Pack (Linux)",
            "value": 970,
            "range": "±32",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 953ms, Q3: 985ms\nAll times: 936, 939, 941, 943, 946, 953, 958, 960, 962, 963, 970, 970, 973, 973, 979, 985, 986, 992, 1090, 1122ms"
          },
          {
            "name": "Repomix Pack (Windows)",
            "value": 1281,
            "range": "±25",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 1276ms, Q3: 1301ms\nAll times: 1257, 1265, 1274, 1275, 1276, 1276, 1277, 1278, 1278, 1279, 1281, 1282, 1289, 1292, 1300, 1301, 1306, 1308, 1324, 1326ms"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "koukun0120@gmail.com",
            "name": "Kazuki Yamada",
            "username": "yamadashy"
          },
          "committer": {
            "email": "koukun0120@gmail.com",
            "name": "Kazuki Yamada",
            "username": "yamadashy"
          },
          "distinct": true,
          "id": "c4c80eb8ab3fad8c60f23ff9280f3f2c65789379",
          "message": "1.18.0",
          "timestamp": "2026-08-05T00:23:03+09:00",
          "tree_id": "5a28d723093840b67ae1ce90b5e1f06d4a536a88",
          "url": "https://github.com/yamadashy/repomix/commit/c4c80eb8ab3fad8c60f23ff9280f3f2c65789379"
        },
        "date": 1785857089459,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "Repomix Pack (macOS)",
            "value": 601,
            "range": "±53",
            "unit": "ms",
            "extra": "Median of 30 runs\nQ1: 566ms, Q3: 619ms\nAll times: 552, 556, 556, 558, 558, 562, 564, 566, 573, 574, 583, 583, 588, 590, 601, 601, 601, 605, 607, 617, 617, 618, 619, 619, 619, 635, 659, 679, 707, 740ms"
          },
          {
            "name": "Repomix Pack (Linux)",
            "value": 971,
            "range": "±22",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 960ms, Q3: 982ms\nAll times: 936, 947, 951, 952, 960, 960, 961, 964, 966, 967, 971, 974, 975, 977, 978, 982, 1018, 1099, 1144, 1239ms"
          },
          {
            "name": "Repomix Pack (Windows)",
            "value": 1329,
            "range": "±33",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 1313ms, Q3: 1346ms\nAll times: 1300, 1302, 1309, 1311, 1312, 1313, 1321, 1322, 1327, 1327, 1329, 1332, 1344, 1345, 1346, 1346, 1355, 1360, 1370, 1501ms"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "koukun0120@gmail.com",
            "name": "Kazuki Yamada",
            "username": "yamadashy"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "cc0a6e16ab5f544c612eaa6eedeeff7b8e119b24",
          "message": "Merge pull request #1768 from yamadashy/renovate/major-root-major-dependencies\n\nfix(deps): update dependency tinyclip to v1",
          "timestamp": "2026-08-07T00:01:27+09:00",
          "tree_id": "0feb717f1b80f9f8a7675c8bc5158709f95c2586",
          "url": "https://github.com/yamadashy/repomix/commit/cc0a6e16ab5f544c612eaa6eedeeff7b8e119b24"
        },
        "date": 1786028608344,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "Repomix Pack (macOS)",
            "value": 737,
            "range": "±143",
            "unit": "ms",
            "extra": "Median of 30 runs\nQ1: 706ms, Q3: 849ms\nAll times: 616, 647, 656, 676, 683, 686, 705, 706, 712, 721, 725, 732, 733, 736, 737, 737, 769, 780, 785, 814, 821, 824, 849, 889, 914, 959, 966, 987, 990, 1221ms"
          },
          {
            "name": "Repomix Pack (Linux)",
            "value": 893,
            "range": "±20",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 881ms, Q3: 901ms\nAll times: 872, 872, 873, 878, 879, 881, 883, 888, 891, 892, 893, 894, 894, 895, 899, 901, 906, 906, 915, 921ms"
          },
          {
            "name": "Repomix Pack (Windows)",
            "value": 1327,
            "range": "±132",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 1319ms, Q3: 1451ms\nAll times: 1283, 1306, 1308, 1313, 1317, 1319, 1319, 1320, 1321, 1325, 1327, 1332, 1342, 1414, 1437, 1451, 1472, 1502, 1662, 2067ms"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "koukun0120@gmail.com",
            "name": "Kazuki Yamada",
            "username": "yamadashy"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "a27ecec777f2e2b22871f3b280767c1625e23c8b",
          "message": "Merge pull request #1774 from yamadashy/dependabot/npm_and_yarn/npm_and_yarn-142266d5e2\n\nchore(deps): bump the npm_and_yarn group across 4 directories with 5 updates",
          "timestamp": "2026-08-07T00:31:00+09:00",
          "tree_id": "4c318d2a44562cf05617c5ef4a02c121d5143694",
          "url": "https://github.com/yamadashy/repomix/commit/a27ecec777f2e2b22871f3b280767c1625e23c8b"
        },
        "date": 1786031222307,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "Repomix Pack (Linux)",
            "value": 938,
            "range": "±63",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 926ms, Q3: 989ms\nAll times: 910, 913, 915, 916, 918, 926, 927, 931, 933, 934, 938, 939, 942, 950, 960, 989, 1017, 1073, 1083, 1096ms"
          },
          {
            "name": "Repomix Pack (Windows)",
            "value": 1023,
            "range": "±23",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 1014ms, Q3: 1037ms\nAll times: 1002, 1006, 1011, 1012, 1013, 1014, 1014, 1018, 1018, 1020, 1023, 1023, 1024, 1026, 1028, 1037, 1038, 1047, 1050, 1051ms"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "koukun0120@gmail.com",
            "name": "Kazuki Yamada",
            "username": "yamadashy"
          },
          "committer": {
            "email": "koukun0120@gmail.com",
            "name": "Kazuki Yamada",
            "username": "yamadashy"
          },
          "distinct": true,
          "id": "6bc6cd918b68b5c8acab37b010be602e8e9f6b88",
          "message": "docs(release): Add v1.18.0 release notes\n\nCo-Authored-By: Claude Fable 5 <noreply@anthropic.com>",
          "timestamp": "2026-08-08T13:30:52+09:00",
          "tree_id": "732758387b4d619b46d1df52f0088472b35ce2e4",
          "url": "https://github.com/yamadashy/repomix/commit/6bc6cd918b68b5c8acab37b010be602e8e9f6b88"
        },
        "date": 1786163534557,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "Repomix Pack (macOS)",
            "value": 617,
            "range": "±65",
            "unit": "ms",
            "extra": "Median of 30 runs\nQ1: 594ms, Q3: 659ms\nAll times: 567, 573, 581, 583, 586, 587, 590, 594, 596, 598, 604, 606, 610, 610, 613, 617, 620, 626, 627, 627, 638, 657, 659, 669, 677, 682, 697, 757, 794, 803ms"
          },
          {
            "name": "Repomix Pack (Linux)",
            "value": 929,
            "range": "±30",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 914ms, Q3: 944ms\nAll times: 908, 908, 913, 913, 914, 914, 917, 921, 923, 926, 929, 930, 931, 934, 935, 944, 946, 950, 952, 975ms"
          },
          {
            "name": "Repomix Pack (Windows)",
            "value": 1160,
            "range": "±20",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 1149ms, Q3: 1169ms\nAll times: 1125, 1136, 1139, 1141, 1141, 1149, 1150, 1151, 1154, 1155, 1160, 1161, 1161, 1162, 1165, 1169, 1172, 1172, 1173, 1180ms"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "koukun0120@gmail.com",
            "name": "Kazuki Yamada",
            "username": "yamadashy"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "3d83e97e191900f976464134f42b62e7bb6cb636",
          "message": "Merge pull request #1780 from yamadashy/chore/browser-version-1.0.2\n\nchore(browser): Bump extension version to 1.0.2",
          "timestamp": "2026-08-08T15:08:22+09:00",
          "tree_id": "90e54a1ecb6f3148d3f6cf579d44b1d90d319349",
          "url": "https://github.com/yamadashy/repomix/commit/3d83e97e191900f976464134f42b62e7bb6cb636"
        },
        "date": 1786169395109,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "Repomix Pack (macOS)",
            "value": 789,
            "range": "±84",
            "unit": "ms",
            "extra": "Median of 30 runs\nQ1: 761ms, Q3: 845ms\nAll times: 699, 727, 738, 742, 744, 753, 756, 761, 765, 765, 766, 767, 769, 774, 785, 789, 793, 799, 805, 805, 811, 821, 845, 850, 863, 866, 872, 911, 916, 970ms"
          },
          {
            "name": "Repomix Pack (Linux)",
            "value": 943,
            "range": "±69",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 931ms, Q3: 1000ms\nAll times: 916, 919, 927, 927, 930, 931, 931, 932, 934, 943, 943, 951, 958, 960, 961, 1000, 1038, 1042, 1048, 1085ms"
          },
          {
            "name": "Repomix Pack (Windows)",
            "value": 1245,
            "range": "±24",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 1232ms, Q3: 1256ms\nAll times: 1180, 1218, 1219, 1220, 1222, 1232, 1234, 1235, 1244, 1245, 1245, 1247, 1249, 1249, 1250, 1256, 1258, 1272, 1293, 1370ms"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "koukun0120@gmail.com",
            "name": "Kazuki Yamada",
            "username": "yamadashy"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "cbd3c300c54d1b89181fea652ccb304582faf860",
          "message": "Merge pull request #1782 from yamadashy/renovate/browser-non-major-dependencies\n\nchore(deps): update dependency @types/chrome to ^0.2.5",
          "timestamp": "2026-08-08T15:10:41+09:00",
          "tree_id": "f53c7443e4b04c2c917b76c46e4ae5298edd802b",
          "url": "https://github.com/yamadashy/repomix/commit/cbd3c300c54d1b89181fea652ccb304582faf860"
        },
        "date": 1786169650382,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "Repomix Pack (macOS)",
            "value": 611,
            "range": "±53",
            "unit": "ms",
            "extra": "Median of 30 runs\nQ1: 584ms, Q3: 637ms\nAll times: 543, 565, 566, 570, 571, 573, 575, 584, 588, 589, 590, 597, 602, 603, 603, 611, 614, 614, 618, 621, 631, 633, 637, 641, 646, 653, 653, 667, 707, 765ms"
          },
          {
            "name": "Repomix Pack (Linux)",
            "value": 933,
            "range": "±103",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 919ms, Q3: 1022ms\nAll times: 904, 913, 913, 916, 918, 919, 921, 925, 927, 931, 933, 933, 936, 937, 948, 1022, 1041, 1041, 1049, 1054ms"
          },
          {
            "name": "Repomix Pack (Windows)",
            "value": 1291,
            "range": "±21",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 1276ms, Q3: 1297ms\nAll times: 1258, 1259, 1271, 1272, 1273, 1276, 1279, 1284, 1286, 1288, 1291, 1293, 1293, 1293, 1296, 1297, 1297, 1299, 1308, 1314ms"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "koukun0120@gmail.com",
            "name": "Kazuki Yamada",
            "username": "yamadashy"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "749e6187b6cee8745fe3e4b3de36c91180b15d09",
          "message": "Merge pull request #1785 from yamadashy/renovate/github-actions-non-major-dependencies\n\nchore(deps): update github-actions non-major dependencies",
          "timestamp": "2026-08-08T15:10:53+09:00",
          "tree_id": "fe3f19b18c395e55015c9de5219bcacff10b8d10",
          "url": "https://github.com/yamadashy/repomix/commit/749e6187b6cee8745fe3e4b3de36c91180b15d09"
        },
        "date": 1786169777912,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "Repomix Pack (macOS)",
            "value": 643,
            "range": "±97",
            "unit": "ms",
            "extra": "Median of 30 runs\nQ1: 619ms, Q3: 716ms\nAll times: 552, 570, 591, 607, 611, 613, 618, 619, 619, 626, 626, 632, 638, 639, 640, 643, 645, 645, 650, 665, 673, 713, 716, 720, 730, 734, 735, 736, 775, 816ms"
          },
          {
            "name": "Repomix Pack (Linux)",
            "value": 878,
            "range": "±20",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 871ms, Q3: 891ms\nAll times: 861, 864, 870, 870, 870, 871, 875, 876, 876, 877, 878, 880, 882, 884, 889, 891, 895, 930, 931, 951ms"
          },
          {
            "name": "Repomix Pack (Windows)",
            "value": 1291,
            "range": "±16",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 1285ms, Q3: 1301ms\nAll times: 1274, 1275, 1280, 1281, 1284, 1285, 1287, 1288, 1289, 1290, 1291, 1291, 1293, 1297, 1300, 1301, 1304, 1307, 1321, 1321ms"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "koukun0120@gmail.com",
            "name": "Kazuki Yamada",
            "username": "yamadashy"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "128495dde0eca8a6a5205f8253250c36249aa64a",
          "message": "Merge pull request #1790 from yamadashy/dependabot/npm_and_yarn/npm_and_yarn-cc8faea62b\n\nchore(deps): bump the npm_and_yarn group across 4 directories with 5 updates",
          "timestamp": "2026-08-08T16:27:41+09:00",
          "tree_id": "71a92022708176ec5249a1ee07185ec3d79cde3a",
          "url": "https://github.com/yamadashy/repomix/commit/128495dde0eca8a6a5205f8253250c36249aa64a"
        },
        "date": 1786174183977,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "Repomix Pack (macOS)",
            "value": 572,
            "range": "±48",
            "unit": "ms",
            "extra": "Median of 30 runs\nQ1: 557ms, Q3: 605ms\nAll times: 533, 541, 543, 547, 548, 551, 554, 557, 566, 567, 568, 569, 570, 571, 572, 572, 574, 583, 584, 586, 595, 597, 605, 609, 611, 616, 641, 647, 684, 799ms"
          },
          {
            "name": "Repomix Pack (Linux)",
            "value": 988,
            "range": "±41",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 974ms, Q3: 1015ms\nAll times: 960, 970, 971, 973, 973, 974, 978, 981, 985, 986, 988, 995, 998, 999, 1012, 1015, 1066, 1084, 1135, 1170ms"
          },
          {
            "name": "Repomix Pack (Windows)",
            "value": 1293,
            "range": "±19",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 1283ms, Q3: 1302ms\nAll times: 1269, 1274, 1279, 1280, 1280, 1283, 1285, 1286, 1289, 1290, 1293, 1295, 1296, 1296, 1301, 1302, 1308, 1309, 1313, 1346ms"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "koukun0120@gmail.com",
            "name": "Kazuki Yamada",
            "username": "yamadashy"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "ffe1f0cf19ae10ebd247c70d9a3ad57a29ecc829",
          "message": "Merge pull request #1786 from yamadashy/renovate/major-browser-major-dependencies\n\nchore(deps): update dependency jsdom to v30",
          "timestamp": "2026-08-08T16:31:43+09:00",
          "tree_id": "6d20808ed2d317fd4d3c23434614e67eba59ec9f",
          "url": "https://github.com/yamadashy/repomix/commit/ffe1f0cf19ae10ebd247c70d9a3ad57a29ecc829"
        },
        "date": 1786174390411,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "Repomix Pack (macOS)",
            "value": 836,
            "range": "±316",
            "unit": "ms",
            "extra": "Median of 30 runs\nQ1: 713ms, Q3: 1029ms\nAll times: 635, 677, 679, 682, 696, 705, 707, 713, 718, 742, 747, 759, 759, 821, 829, 836, 852, 855, 880, 897, 989, 991, 1029, 1034, 1034, 1043, 1130, 1178, 1205, 1213ms"
          },
          {
            "name": "Repomix Pack (Linux)",
            "value": 1093,
            "range": "±26",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 1081ms, Q3: 1107ms\nAll times: 1057, 1070, 1072, 1075, 1077, 1081, 1083, 1084, 1086, 1092, 1093, 1099, 1100, 1105, 1105, 1107, 1114, 1116, 1116, 1130ms"
          },
          {
            "name": "Repomix Pack (Windows)",
            "value": 1253,
            "range": "±26",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 1241ms, Q3: 1267ms\nAll times: 1212, 1231, 1232, 1233, 1234, 1241, 1242, 1242, 1242, 1248, 1253, 1256, 1259, 1264, 1267, 1267, 1268, 1276, 1290, 1421ms"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "koukun0120@gmail.com",
            "name": "Kazuki Yamada",
            "username": "yamadashy"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "0c298476b7d249ca680e42059203bd76d341a44b",
          "message": "Merge pull request #1791 from yamadashy/renovate/github-actions-non-major-dependencies\n\nchore(deps): update zizmorcore/zizmor-action action to v0.6.2",
          "timestamp": "2026-08-09T23:48:26+09:00",
          "tree_id": "85f4ae9c2727593bc1410f4dcfe5ec8fb3a067b0",
          "url": "https://github.com/yamadashy/repomix/commit/0c298476b7d249ca680e42059203bd76d341a44b"
        },
        "date": 1786287060455,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "Repomix Pack (macOS)",
            "value": 619,
            "range": "±143",
            "unit": "ms",
            "extra": "Median of 30 runs\nQ1: 567ms, Q3: 710ms\nAll times: 547, 549, 549, 551, 555, 557, 561, 567, 570, 574, 576, 582, 592, 593, 611, 619, 619, 662, 666, 683, 702, 709, 710, 725, 729, 743, 757, 770, 842, 859ms"
          },
          {
            "name": "Repomix Pack (Linux)",
            "value": 931,
            "range": "±23",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 922ms, Q3: 945ms\nAll times: 907, 908, 909, 909, 920, 922, 924, 924, 925, 926, 931, 936, 936, 937, 938, 945, 946, 947, 951, 951ms"
          },
          {
            "name": "Repomix Pack (Windows)",
            "value": 1280,
            "range": "±19",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 1273ms, Q3: 1292ms\nAll times: 1225, 1261, 1261, 1267, 1268, 1273, 1273, 1275, 1276, 1276, 1280, 1282, 1288, 1291, 1291, 1292, 1292, 1303, 1313, 1321ms"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "koukun0120@gmail.com",
            "name": "Kazuki Yamada",
            "username": "yamadashy"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "8175eb14942646324a51e15d5702840a2ebeab57",
          "message": "Merge pull request #1793 from yamadashy/renovate/root-non-major-dependencies\n\nchore(deps): update dependency tsx to ^4.23.3",
          "timestamp": "2026-08-09T23:48:42+09:00",
          "tree_id": "2603ed3942d805cd3ac7a71322cd2bb98939b04f",
          "url": "https://github.com/yamadashy/repomix/commit/8175eb14942646324a51e15d5702840a2ebeab57"
        },
        "date": 1786287164278,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "Repomix Pack (macOS)",
            "value": 566,
            "range": "±39",
            "unit": "ms",
            "extra": "Median of 30 runs\nQ1: 554ms, Q3: 593ms\nAll times: 535, 540, 541, 544, 545, 546, 553, 554, 559, 560, 561, 562, 563, 563, 565, 566, 567, 568, 570, 581, 583, 593, 593, 595, 606, 615, 626, 647, 697, 710ms"
          },
          {
            "name": "Repomix Pack (Linux)",
            "value": 997,
            "range": "±66",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 987ms, Q3: 1053ms\nAll times: 958, 962, 965, 975, 983, 987, 989, 989, 989, 997, 997, 1002, 1005, 1016, 1048, 1053, 1099, 1112, 1127, 1130ms"
          },
          {
            "name": "Repomix Pack (Windows)",
            "value": 1220,
            "range": "±28",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 1212ms, Q3: 1240ms\nAll times: 1200, 1201, 1202, 1207, 1209, 1212, 1214, 1215, 1218, 1218, 1220, 1228, 1228, 1235, 1239, 1240, 1251, 1261, 1396, 1614ms"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "koukun0120@gmail.com",
            "name": "Kazuki Yamada",
            "username": "yamadashy"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "34e7432baf0acc9263b94e3450b1ca4b1a1068a4",
          "message": "Merge pull request #1798 from yamadashy/security/pin-remote-clone-git-removal\n\ntest(security): Pin that a remote clone's .git is always removed",
          "timestamp": "2026-08-11T10:49:10+09:00",
          "tree_id": "b7848ebe25fa34c4d61b58b56656c7696163a4e8",
          "url": "https://github.com/yamadashy/repomix/commit/34e7432baf0acc9263b94e3450b1ca4b1a1068a4"
        },
        "date": 1786413036829,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "Repomix Pack (macOS)",
            "value": 648,
            "range": "±120",
            "unit": "ms",
            "extra": "Median of 30 runs\nQ1: 608ms, Q3: 728ms\nAll times: 579, 580, 585, 589, 598, 604, 607, 608, 612, 619, 620, 636, 637, 643, 647, 648, 654, 660, 661, 669, 679, 706, 728, 748, 764, 771, 788, 805, 821, 878ms"
          },
          {
            "name": "Repomix Pack (Linux)",
            "value": 893,
            "range": "±52",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 883ms, Q3: 935ms\nAll times: 860, 875, 877, 879, 881, 883, 883, 884, 885, 886, 893, 901, 903, 911, 929, 935, 995, 1030, 1031, 1047ms"
          },
          {
            "name": "Repomix Pack (Windows)",
            "value": 1222,
            "range": "±19",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 1215ms, Q3: 1234ms\nAll times: 1192, 1194, 1210, 1210, 1214, 1215, 1215, 1216, 1216, 1218, 1222, 1222, 1224, 1228, 1228, 1234, 1236, 1239, 1249, 1261ms"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "koukun0120@gmail.com",
            "name": "Kazuki Yamada",
            "username": "yamadashy"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "f65142f9fdc63cc4e15e6f8b4d9393e6e08b1238",
          "message": "Merge pull request #1797 from yamadashy/chore/review-agents-report-all\n\nchore(agents): Stop reviewer agents from pre-filtering findings",
          "timestamp": "2026-08-11T12:34:36+09:00",
          "tree_id": "d9c32fa689e8a9504ca64f9c0eec8f3a3845993f",
          "url": "https://github.com/yamadashy/repomix/commit/f65142f9fdc63cc4e15e6f8b4d9393e6e08b1238"
        },
        "date": 1786419356696,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "Repomix Pack (macOS)",
            "value": 609,
            "range": "±52",
            "unit": "ms",
            "extra": "Median of 30 runs\nQ1: 580ms, Q3: 632ms\nAll times: 556, 557, 562, 563, 564, 571, 578, 580, 583, 584, 585, 586, 592, 599, 601, 609, 609, 611, 612, 616, 628, 628, 632, 648, 656, 690, 715, 772, 775, 791ms"
          },
          {
            "name": "Repomix Pack (Linux)",
            "value": 680,
            "range": "±10",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 678ms, Q3: 688ms\nAll times: 671, 673, 675, 675, 677, 678, 678, 679, 679, 679, 680, 682, 683, 685, 687, 688, 689, 691, 691, 698ms"
          },
          {
            "name": "Repomix Pack (Windows)",
            "value": 1238,
            "range": "±33",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 1219ms, Q3: 1252ms\nAll times: 1207, 1214, 1214, 1217, 1218, 1219, 1227, 1227, 1230, 1231, 1238, 1246, 1246, 1246, 1247, 1252, 1261, 1263, 1269, 1287ms"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "koukun0120@gmail.com",
            "name": "Kazuki Yamada",
            "username": "yamadashy"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "e3b15a406ed78d8a463620a032a059ce911bfc0e",
          "message": "Merge pull request #1800 from yamadashy/chore/biome-ignore-browser-output\n\nchore(browser): Exclude WXT build output from biome",
          "timestamp": "2026-08-11T12:55:54+09:00",
          "tree_id": "53226d596754db8851ffee90f72e2a29f7c692b9",
          "url": "https://github.com/yamadashy/repomix/commit/e3b15a406ed78d8a463620a032a059ce911bfc0e"
        },
        "date": 1786420637744,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "Repomix Pack (macOS)",
            "value": 942,
            "range": "±214",
            "unit": "ms",
            "extra": "Median of 30 runs\nQ1: 839ms, Q3: 1053ms\nAll times: 728, 772, 801, 814, 815, 836, 836, 839, 881, 883, 902, 904, 908, 913, 916, 942, 958, 961, 993, 998, 1031, 1046, 1053, 1056, 1057, 1069, 1094, 1096, 1114, 1132ms"
          },
          {
            "name": "Repomix Pack (Linux)",
            "value": 902,
            "range": "±38",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 889ms, Q3: 927ms\nAll times: 876, 880, 887, 887, 889, 889, 893, 894, 899, 901, 902, 903, 907, 908, 911, 927, 992, 1057, 1057, 1074ms"
          },
          {
            "name": "Repomix Pack (Windows)",
            "value": 1160,
            "range": "±23",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 1147ms, Q3: 1170ms\nAll times: 1135, 1136, 1145, 1145, 1147, 1147, 1148, 1149, 1152, 1157, 1160, 1162, 1165, 1166, 1167, 1170, 1173, 1184, 1189, 1189ms"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "koukun0120@gmail.com",
            "name": "Kazuki Yamada",
            "username": "yamadashy"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "5802d197e222a0702566787addc9378c461cf010",
          "message": "Merge pull request #1801 from yamadashy/renovate/browser-non-major-dependencies\n\nchore(deps): update dependency tsx to ^4.23.11",
          "timestamp": "2026-08-15T17:34:32+09:00",
          "tree_id": "daf39610d6b2ca93c7a7f781a5a1f01eb167f076",
          "url": "https://github.com/yamadashy/repomix/commit/5802d197e222a0702566787addc9378c461cf010"
        },
        "date": 1786782970589,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "Repomix Pack (macOS)",
            "value": 579,
            "range": "±71",
            "unit": "ms",
            "extra": "Median of 30 runs\nQ1: 559ms, Q3: 630ms\nAll times: 547, 548, 549, 552, 554, 555, 559, 559, 560, 563, 564, 566, 566, 570, 578, 579, 583, 586, 586, 589, 589, 614, 630, 640, 654, 656, 660, 674, 686, 705ms"
          },
          {
            "name": "Repomix Pack (Linux)",
            "value": 925,
            "range": "±29",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 919ms, Q3: 948ms\nAll times: 906, 912, 914, 916, 917, 919, 920, 922, 924, 924, 925, 933, 933, 935, 944, 948, 949, 952, 961, 1011ms"
          },
          {
            "name": "Repomix Pack (Windows)",
            "value": 1321,
            "range": "±17",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 1314ms, Q3: 1331ms\nAll times: 1305, 1307, 1307, 1310, 1313, 1314, 1314, 1315, 1317, 1317, 1321, 1324, 1328, 1330, 1330, 1331, 1332, 1334, 1335, 1364ms"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "koukun0120@gmail.com",
            "name": "Kazuki Yamada",
            "username": "yamadashy"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "78dd56d54eaa1f4ca91e287e2bdfb3c547f64315",
          "message": "Merge pull request #1803 from yamadashy/renovate/root-non-major-dependencies\n\nfix(deps): update root non-major dependencies",
          "timestamp": "2026-08-15T17:34:42+09:00",
          "tree_id": "6b4437e860d45db2eac022c41f65dbc99faa32be",
          "url": "https://github.com/yamadashy/repomix/commit/78dd56d54eaa1f4ca91e287e2bdfb3c547f64315"
        },
        "date": 1786783088082,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "Repomix Pack (macOS)",
            "value": 655,
            "range": "±69",
            "unit": "ms",
            "extra": "Median of 30 runs\nQ1: 630ms, Q3: 699ms\nAll times: 604, 611, 613, 614, 624, 627, 628, 630, 630, 630, 632, 633, 638, 645, 653, 655, 657, 667, 672, 676, 680, 684, 699, 705, 712, 712, 714, 731, 807, 864ms"
          },
          {
            "name": "Repomix Pack (Linux)",
            "value": 884,
            "range": "±44",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 871ms, Q3: 915ms\nAll times: 866, 868, 869, 870, 871, 871, 875, 876, 877, 882, 884, 886, 887, 888, 895, 915, 1011, 1022, 1034, 1103ms"
          },
          {
            "name": "Repomix Pack (Windows)",
            "value": 1305,
            "range": "±17",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 1300ms, Q3: 1317ms\nAll times: 1284, 1287, 1295, 1298, 1300, 1300, 1303, 1303, 1304, 1305, 1305, 1306, 1312, 1313, 1315, 1317, 1324, 1327, 1329, 1370ms"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "koukun0120@gmail.com",
            "name": "Kazuki Yamada",
            "username": "yamadashy"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "7bbf052a48e942315deabdf146e62fd0fc1f091a",
          "message": "Merge pull request #1775 from yamadashy/fix/gitignore-backslash-crash\n\ntest(core): Add regression tests for the Windows .gitignore backslash crash",
          "timestamp": "2026-08-15T17:47:15+09:00",
          "tree_id": "2510df8461dd29d9ed2276ba29ff1d8b5029530a",
          "url": "https://github.com/yamadashy/repomix/commit/7bbf052a48e942315deabdf146e62fd0fc1f091a"
        },
        "date": 1786783743372,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "Repomix Pack (macOS)",
            "value": 710,
            "range": "±218",
            "unit": "ms",
            "extra": "Median of 30 runs\nQ1: 648ms, Q3: 866ms\nAll times: 569, 591, 602, 607, 614, 625, 626, 648, 652, 652, 656, 663, 665, 687, 689, 710, 720, 732, 744, 805, 818, 820, 866, 879, 916, 934, 947, 995, 1020, 1158ms"
          },
          {
            "name": "Repomix Pack (Linux)",
            "value": 803,
            "range": "±18",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 796ms, Q3: 814ms\nAll times: 788, 788, 789, 790, 791, 796, 796, 801, 802, 802, 803, 804, 807, 808, 811, 814, 829, 855, 949, 975ms"
          },
          {
            "name": "Repomix Pack (Windows)",
            "value": 1221,
            "range": "±20",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 1215ms, Q3: 1235ms\nAll times: 1194, 1201, 1207, 1212, 1212, 1215, 1216, 1216, 1217, 1219, 1221, 1222, 1225, 1228, 1230, 1235, 1237, 1244, 1250, 1256ms"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "koukun0120@gmail.com",
            "name": "Kazuki Yamada",
            "username": "yamadashy"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "367b94a1b32ac3310688a89be9a408f0c6778a82",
          "message": "Merge pull request #1807 from yamadashy/chore/claude-review-selective-agents\n\nchore(agents): Selective reviewer spawning, two new specialist agents, review workflow tuning",
          "timestamp": "2026-08-19T00:23:09+09:00",
          "tree_id": "3a5e84fb1e2cc3b51ce866acd53a9c8d3398a7a2",
          "url": "https://github.com/yamadashy/repomix/commit/367b94a1b32ac3310688a89be9a408f0c6778a82"
        },
        "date": 1787066674477,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "Repomix Pack (macOS)",
            "value": 615,
            "range": "±53",
            "unit": "ms",
            "extra": "Median of 30 runs\nQ1: 586ms, Q3: 639ms\nAll times: 552, 555, 559, 566, 575, 577, 578, 586, 590, 600, 600, 601, 603, 605, 609, 615, 619, 625, 626, 638, 638, 639, 639, 644, 648, 650, 658, 695, 797, 801ms"
          },
          {
            "name": "Repomix Pack (Linux)",
            "value": 825,
            "range": "±78",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 811ms, Q3: 889ms\nAll times: 802, 804, 806, 807, 808, 811, 812, 815, 817, 824, 825, 827, 828, 830, 833, 889, 923, 934, 936, 967ms"
          },
          {
            "name": "Repomix Pack (Windows)",
            "value": 1234,
            "range": "±32",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 1218ms, Q3: 1250ms\nAll times: 1198, 1212, 1213, 1216, 1217, 1218, 1223, 1224, 1224, 1233, 1234, 1237, 1239, 1242, 1242, 1250, 1252, 1253, 1259, 1263ms"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "koukun0120@gmail.com",
            "name": "Kazuki Yamada",
            "username": "yamadashy"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "c898ff0b3612bc6222c703c965d2468ac9ead952",
          "message": "Merge pull request #1806 from yamadashy/renovate/root-non-major-dependencies\n\nfix(deps): update root non-major dependencies",
          "timestamp": "2026-08-19T00:48:13+09:00",
          "tree_id": "20485ba094b37062f27498f32396e9d61560d1bb",
          "url": "https://github.com/yamadashy/repomix/commit/c898ff0b3612bc6222c703c965d2468ac9ead952"
        },
        "date": 1787068217347,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "Repomix Pack (macOS)",
            "value": 1281,
            "range": "±235",
            "unit": "ms",
            "extra": "Median of 30 runs\nQ1: 1160ms, Q3: 1395ms\nAll times: 923, 1036, 1066, 1099, 1126, 1129, 1133, 1160, 1172, 1202, 1218, 1226, 1228, 1244, 1275, 1281, 1285, 1287, 1302, 1333, 1377, 1377, 1395, 1397, 1442, 1456, 1512, 1538, 1566, 2014ms"
          },
          {
            "name": "Repomix Pack (Linux)",
            "value": 894,
            "range": "±18",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 880ms, Q3: 898ms\nAll times: 862, 873, 876, 877, 878, 880, 881, 881, 884, 885, 894, 895, 896, 898, 898, 898, 900, 908, 908, 913ms"
          },
          {
            "name": "Repomix Pack (Windows)",
            "value": 1253,
            "range": "±17",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 1246ms, Q3: 1263ms\nAll times: 1236, 1236, 1237, 1243, 1246, 1246, 1247, 1248, 1248, 1253, 1253, 1255, 1257, 1261, 1263, 1263, 1265, 1272, 1281, 1288ms"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "koukun0120@gmail.com",
            "name": "Kazuki Yamada",
            "username": "yamadashy"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "85b63b9dfac32a55d6a99c3d878a4e6baac18511",
          "message": "Merge pull request #1811 from yamadashy/renovate/browser-non-major-dependencies\n\nchore(deps): update browser non-major dependencies",
          "timestamp": "2026-08-22T23:27:11+09:00",
          "tree_id": "63fafc950b2d838bd33817bb214fbb48594bc3e6",
          "url": "https://github.com/yamadashy/repomix/commit/85b63b9dfac32a55d6a99c3d878a4e6baac18511"
        },
        "date": 1787408970142,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "Repomix Pack (macOS)",
            "value": 801,
            "range": "±238",
            "unit": "ms",
            "extra": "Median of 30 runs\nQ1: 655ms, Q3: 893ms\nAll times: 578, 594, 596, 615, 631, 645, 648, 655, 659, 694, 748, 759, 762, 780, 801, 801, 827, 849, 856, 865, 876, 885, 893, 903, 931, 944, 950, 976, 976, 987ms"
          },
          {
            "name": "Repomix Pack (Linux)",
            "value": 920,
            "range": "±28",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 911ms, Q3: 939ms\nAll times: 897, 899, 904, 904, 910, 911, 918, 918, 918, 920, 920, 922, 933, 937, 939, 939, 948, 950, 957, 957ms"
          },
          {
            "name": "Repomix Pack (Windows)",
            "value": 1168,
            "range": "±16",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 1158ms, Q3: 1174ms\nAll times: 1145, 1154, 1156, 1156, 1158, 1158, 1163, 1164, 1166, 1166, 1168, 1168, 1169, 1171, 1172, 1174, 1187, 1189, 1196, 1200ms"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "koukun0120@gmail.com",
            "name": "Kazuki Yamada",
            "username": "yamadashy"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "9db9dc4fe15cfabc5f0092ac99da8f01314d8cad",
          "message": "Merge pull request #1813 from yamadashy/renovate/root-non-major-dependencies\n\nfix(deps): update dependency fast-xml-builder to ^1.3.1",
          "timestamp": "2026-08-22T23:27:39+09:00",
          "tree_id": "5532103dbd48dc3917bc4a9d8ff0ac9824e26c57",
          "url": "https://github.com/yamadashy/repomix/commit/9db9dc4fe15cfabc5f0092ac99da8f01314d8cad"
        },
        "date": 1787409074817,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "Repomix Pack (macOS)",
            "value": 993,
            "range": "±157",
            "unit": "ms",
            "extra": "Median of 30 runs\nQ1: 933ms, Q3: 1090ms\nAll times: 804, 869, 896, 913, 915, 918, 925, 933, 935, 935, 940, 954, 958, 972, 974, 993, 1012, 1017, 1022, 1027, 1059, 1090, 1090, 1118, 1177, 1187, 1211, 1271, 1287, 1475ms"
          },
          {
            "name": "Repomix Pack (Linux)",
            "value": 976,
            "range": "±68",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 962ms, Q3: 1030ms\nAll times: 944, 944, 951, 954, 958, 962, 962, 963, 973, 976, 976, 978, 983, 989, 1019, 1030, 1055, 1092, 1126, 1128ms"
          },
          {
            "name": "Repomix Pack (Windows)",
            "value": 1352,
            "range": "±16",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 1343ms, Q3: 1359ms\nAll times: 1332, 1333, 1338, 1341, 1342, 1343, 1344, 1347, 1351, 1351, 1352, 1354, 1354, 1356, 1356, 1359, 1364, 1395, 1399, 1416ms"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "koukun0120@gmail.com",
            "name": "Kazuki Yamada",
            "username": "yamadashy"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "f465ad909315a22120636baf03fa5e28701a50cb",
          "message": "Merge pull request #1816 from yamadashy/renovate/major-root-major-dependencies\n\nfix(deps): update dependency gpt-tokenizer to v4",
          "timestamp": "2026-08-23T17:56:20+09:00",
          "tree_id": "fd093fe0481e3abd158fbdf96efffd9488e0f3f5",
          "url": "https://github.com/yamadashy/repomix/commit/f465ad909315a22120636baf03fa5e28701a50cb"
        },
        "date": 1787475503702,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "Repomix Pack (macOS)",
            "value": 612,
            "range": "±100",
            "unit": "ms",
            "extra": "Median of 30 runs\nQ1: 583ms, Q3: 683ms\nAll times: 559, 562, 564, 567, 568, 568, 572, 583, 583, 592, 595, 605, 607, 608, 610, 612, 625, 637, 648, 665, 676, 680, 683, 692, 693, 717, 757, 776, 787, 840ms"
          },
          {
            "name": "Repomix Pack (Linux)",
            "value": 887,
            "range": "±74",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 879ms, Q3: 953ms\nAll times: 859, 860, 870, 875, 878, 879, 880, 882, 882, 883, 887, 888, 896, 902, 908, 953, 968, 988, 989, 1015ms"
          },
          {
            "name": "Repomix Pack (Windows)",
            "value": 1243,
            "range": "±50",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 1229ms, Q3: 1279ms\nAll times: 1208, 1210, 1224, 1227, 1227, 1229, 1230, 1240, 1240, 1242, 1243, 1247, 1248, 1252, 1263, 1279, 1281, 1363, 1431, 1500ms"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "koukun0120@gmail.com",
            "name": "Kazuki Yamada",
            "username": "yamadashy"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "afe7613d43581b17597c960dc4d1197c5306e563",
          "message": "Merge pull request #1823 from yamadashy/renovate/browser-non-major-dependencies\n\nchore(deps): update browser non-major dependencies",
          "timestamp": "2026-08-29T11:52:08+09:00",
          "tree_id": "5937f061c31848fb0bb24cda3f8d8c9b2e00035a",
          "url": "https://github.com/yamadashy/repomix/commit/afe7613d43581b17597c960dc4d1197c5306e563"
        },
        "date": 1787972041641,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "Repomix Pack (macOS)",
            "value": 903,
            "range": "±116",
            "unit": "ms",
            "extra": "Median of 30 runs\nQ1: 847ms, Q3: 963ms\nAll times: 780, 795, 801, 803, 810, 840, 844, 847, 847, 850, 862, 869, 876, 880, 884, 903, 924, 932, 938, 939, 950, 959, 963, 965, 979, 1009, 1093, 1114, 1360, 1747ms"
          },
          {
            "name": "Repomix Pack (Linux)",
            "value": 707,
            "range": "±102",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 688ms, Q3: 790ms\nAll times: 675, 678, 681, 685, 687, 688, 689, 694, 698, 701, 707, 720, 747, 747, 785, 790, 798, 818, 820, 855ms"
          },
          {
            "name": "Repomix Pack (Windows)",
            "value": 1336,
            "range": "±41",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 1323ms, Q3: 1364ms\nAll times: 1303, 1304, 1307, 1309, 1311, 1323, 1323, 1326, 1328, 1334, 1336, 1336, 1338, 1362, 1364, 1364, 1372, 1378, 1454, 1529ms"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "koukun0120@gmail.com",
            "name": "Kazuki Yamada",
            "username": "yamadashy"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "18f4aedc4d1aa692a02084d1036a1e0892d31c5d",
          "message": "Merge pull request #1825 from yamadashy/renovate/root-non-major-dependencies\n\nfix(deps): update root non-major dependencies",
          "timestamp": "2026-08-29T11:53:21+09:00",
          "tree_id": "07b7e0132d231043c5f4d1efb5d6a00f03eeb847",
          "url": "https://github.com/yamadashy/repomix/commit/18f4aedc4d1aa692a02084d1036a1e0892d31c5d"
        },
        "date": 1787972192289,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "Repomix Pack (macOS)",
            "value": 617,
            "range": "±154",
            "unit": "ms",
            "extra": "Median of 30 runs\nQ1: 591ms, Q3: 745ms\nAll times: 558, 565, 569, 577, 581, 583, 583, 591, 591, 593, 602, 604, 604, 610, 615, 617, 621, 630, 647, 670, 701, 731, 745, 745, 784, 784, 788, 822, 825, 908ms"
          },
          {
            "name": "Repomix Pack (Linux)",
            "value": 935,
            "range": "±29",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 928ms, Q3: 957ms\nAll times: 902, 903, 910, 919, 924, 928, 928, 931, 933, 934, 935, 937, 941, 951, 956, 957, 1054, 1071, 1121, 1145ms"
          },
          {
            "name": "Repomix Pack (Windows)",
            "value": 845,
            "range": "±24",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 837ms, Q3: 861ms\nAll times: 822, 823, 824, 829, 835, 837, 842, 843, 844, 844, 845, 845, 850, 850, 856, 861, 865, 868, 916, 999ms"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "koukun0120@gmail.com",
            "name": "Kazuki Yamada",
            "username": "yamadashy"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "4eed7edd13f3586fa0268c17ee5c02328f5c625a",
          "message": "Merge pull request #1818 from yamadashy/feat/mcp-registry\n\nfeat(mcp): Add MCP Registry publishing metadata and workflow",
          "timestamp": "2026-08-29T21:30:14+09:00",
          "tree_id": "057ee39480212c6e4209e289c095b1e1d2b3ccef",
          "url": "https://github.com/yamadashy/repomix/commit/4eed7edd13f3586fa0268c17ee5c02328f5c625a"
        },
        "date": 1788006738340,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "Repomix Pack (macOS)",
            "value": 580,
            "range": "±48",
            "unit": "ms",
            "extra": "Median of 30 runs\nQ1: 560ms, Q3: 608ms\nAll times: 546, 546, 548, 549, 553, 558, 560, 560, 561, 565, 566, 571, 574, 574, 580, 580, 580, 591, 592, 596, 599, 599, 608, 609, 614, 624, 624, 628, 661, 666ms"
          },
          {
            "name": "Repomix Pack (Linux)",
            "value": 888,
            "range": "±14",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 883ms, Q3: 897ms\nAll times: 874, 879, 880, 882, 882, 883, 884, 887, 888, 888, 888, 891, 891, 893, 895, 897, 905, 914, 919, 946ms"
          },
          {
            "name": "Repomix Pack (Windows)",
            "value": 1289,
            "range": "±81",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 1258ms, Q3: 1339ms\nAll times: 1231, 1236, 1244, 1247, 1253, 1258, 1268, 1279, 1280, 1285, 1289, 1299, 1300, 1304, 1310, 1339, 1370, 1373, 1667, 1786ms"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "koukun0120@gmail.com",
            "name": "Kazuki Yamada",
            "username": "yamadashy"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "887770d2a2bb617ecdb6548954dd1385f66fa7cf",
          "message": "Merge pull request #1827 from yamadashy/security/npm-publish-split\n\nfix(security): Keep dependency code out of the npm-publishing job",
          "timestamp": "2026-08-29T23:01:04+09:00",
          "tree_id": "a7d91ac20397064bb9696fd56c4dbb26e4ef9a45",
          "url": "https://github.com/yamadashy/repomix/commit/887770d2a2bb617ecdb6548954dd1385f66fa7cf"
        },
        "date": 1788012150070,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "Repomix Pack (macOS)",
            "value": 593,
            "range": "±48",
            "unit": "ms",
            "extra": "Median of 30 runs\nQ1: 568ms, Q3: 616ms\nAll times: 547, 548, 552, 554, 554, 555, 564, 568, 569, 570, 577, 583, 586, 586, 592, 593, 600, 602, 603, 603, 612, 614, 616, 626, 641, 642, 644, 648, 669, 723ms"
          },
          {
            "name": "Repomix Pack (Linux)",
            "value": 960,
            "range": "±57",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 950ms, Q3: 1007ms\nAll times: 923, 926, 935, 943, 947, 950, 951, 953, 953, 956, 960, 963, 967, 968, 1006, 1007, 1024, 1063, 1115, 1120ms"
          },
          {
            "name": "Repomix Pack (Windows)",
            "value": 1170,
            "range": "±80",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 1160ms, Q3: 1240ms\nAll times: 1144, 1149, 1150, 1152, 1156, 1160, 1165, 1166, 1168, 1169, 1170, 1170, 1177, 1178, 1198, 1240, 1257, 1261, 1346, 1520ms"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "koukun0120@gmail.com",
            "name": "Kazuki Yamada",
            "username": "yamadashy"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "b79ca3b5abcaea81d681d9436fd34d6b9a51eb6c",
          "message": "Merge pull request #1828 from yamadashy/renovate/github-actions-non-major-dependencies\n\nchore(deps): update anthropics/claude-code-action action to v1.0.201",
          "timestamp": "2026-08-30T18:38:05+09:00",
          "tree_id": "4478457d3b877f067fc8f03c33c6217cce3173cc",
          "url": "https://github.com/yamadashy/repomix/commit/b79ca3b5abcaea81d681d9436fd34d6b9a51eb6c"
        },
        "date": 1788082767939,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "Repomix Pack (macOS)",
            "value": 622,
            "range": "±89",
            "unit": "ms",
            "extra": "Median of 30 runs\nQ1: 600ms, Q3: 689ms\nAll times: 574, 589, 592, 593, 594, 594, 600, 600, 600, 601, 606, 608, 608, 616, 618, 622, 623, 623, 646, 649, 653, 678, 689, 701, 724, 734, 767, 805, 856, 958ms"
          },
          {
            "name": "Repomix Pack (Linux)",
            "value": 953,
            "range": "±18",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 945ms, Q3: 963ms\nAll times: 917, 930, 941, 942, 945, 945, 948, 948, 949, 950, 953, 954, 954, 958, 959, 963, 967, 970, 1104, 1127ms"
          },
          {
            "name": "Repomix Pack (Windows)",
            "value": 1324,
            "range": "±19",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 1312ms, Q3: 1331ms\nAll times: 1300, 1301, 1307, 1309, 1310, 1312, 1314, 1317, 1321, 1322, 1324, 1325, 1325, 1325, 1326, 1331, 1333, 1335, 1335, 1361ms"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "koukun0120@gmail.com",
            "name": "Kazuki Yamada",
            "username": "yamadashy"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "5f61ddc19da4725e9b7946922506c4f79c8ca72d",
          "message": "Merge pull request #1829 from yamadashy/renovate/root-non-major-dependencies\n\nfix(deps): update root non-major dependencies",
          "timestamp": "2026-09-02T23:38:27+09:00",
          "tree_id": "9cce10d82a07a91ad62e512b4470cc08aa27ac4f",
          "url": "https://github.com/yamadashy/repomix/commit/5f61ddc19da4725e9b7946922506c4f79c8ca72d"
        },
        "date": 1788360027129,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "Repomix Pack (macOS)",
            "value": 546,
            "range": "±52",
            "unit": "ms",
            "extra": "Median of 30 runs\nQ1: 511ms, Q3: 563ms\nAll times: 491, 498, 499, 502, 509, 510, 511, 511, 515, 519, 532, 536, 539, 541, 546, 546, 547, 550, 554, 556, 559, 560, 563, 564, 566, 569, 579, 593, 595, 599ms"
          },
          {
            "name": "Repomix Pack (Linux)",
            "value": 909,
            "range": "±24",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 905ms, Q3: 929ms\nAll times: 891, 896, 898, 903, 905, 905, 905, 906, 907, 908, 909, 913, 921, 928, 929, 929, 934, 937, 959, 966ms"
          },
          {
            "name": "Repomix Pack (Windows)",
            "value": 1275,
            "range": "±21",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 1270ms, Q3: 1291ms\nAll times: 1254, 1258, 1259, 1262, 1269, 1270, 1270, 1270, 1272, 1272, 1275, 1277, 1285, 1289, 1289, 1291, 1293, 1297, 1317, 1341ms"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "koukun0120@gmail.com",
            "name": "Kazuki Yamada",
            "username": "yamadashy"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "f6aa386e7bf45cf6301e2abd1e79fa729aabeecd",
          "message": "Merge pull request #1831 from yamadashy/renovate/npm-xmldom-xmldom-vulnerability\n\nchore(deps): update dependency @xmldom/xmldom to v0.9.12 [security]",
          "timestamp": "2026-09-03T23:45:36+09:00",
          "tree_id": "053dc98484a6a98c160d3630aae0c6702857658b",
          "url": "https://github.com/yamadashy/repomix/commit/f6aa386e7bf45cf6301e2abd1e79fa729aabeecd"
        },
        "date": 1788446833776,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "Repomix Pack (macOS)",
            "value": 996,
            "range": "±211",
            "unit": "ms",
            "extra": "Median of 30 runs\nQ1: 838ms, Q3: 1049ms\nAll times: 686, 698, 703, 740, 746, 752, 813, 838, 865, 878, 909, 922, 927, 929, 994, 996, 1003, 1012, 1015, 1030, 1037, 1048, 1049, 1070, 1086, 1098, 1110, 1114, 1196, 1293ms"
          },
          {
            "name": "Repomix Pack (Linux)",
            "value": 943,
            "range": "±19",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 935ms, Q3: 954ms\nAll times: 915, 919, 922, 933, 933, 935, 936, 937, 938, 943, 943, 944, 946, 953, 953, 954, 955, 959, 1054, 1055ms"
          },
          {
            "name": "Repomix Pack (Windows)",
            "value": 1332,
            "range": "±16",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 1323ms, Q3: 1339ms\nAll times: 1299, 1301, 1317, 1319, 1321, 1323, 1323, 1331, 1331, 1331, 1332, 1334, 1334, 1335, 1336, 1339, 1341, 1342, 1351, 1358ms"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "koukun0120@gmail.com",
            "name": "Kazuki Yamada",
            "username": "yamadashy"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "760edac91240bbe5d4113bc38e5a40c5edbdb946",
          "message": "Merge pull request #1832 from yamadashy/dependabot/npm_and_yarn/npm_and_yarn-ce439ab675\n\nchore(deps): bump the npm_and_yarn group across 3 directories with 2 updates",
          "timestamp": "2026-09-03T23:55:11+09:00",
          "tree_id": "aab13c79d7cbed39daebe8b5f7e99676f09f5df2",
          "url": "https://github.com/yamadashy/repomix/commit/760edac91240bbe5d4113bc38e5a40c5edbdb946"
        },
        "date": 1788447405130,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "Repomix Pack (macOS)",
            "value": 690,
            "range": "±85",
            "unit": "ms",
            "extra": "Median of 30 runs\nQ1: 649ms, Q3: 734ms\nAll times: 582, 607, 619, 624, 630, 646, 648, 649, 653, 660, 663, 667, 679, 686, 686, 690, 690, 696, 712, 715, 722, 728, 734, 740, 767, 791, 794, 795, 835, 840ms"
          },
          {
            "name": "Repomix Pack (Linux)",
            "value": 884,
            "range": "±26",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 877ms, Q3: 903ms\nAll times: 867, 867, 868, 870, 873, 877, 879, 879, 882, 883, 884, 885, 886, 887, 887, 903, 916, 938, 982, 1002ms"
          },
          {
            "name": "Repomix Pack (Windows)",
            "value": 1316,
            "range": "±26",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 1305ms, Q3: 1331ms\nAll times: 1296, 1297, 1300, 1301, 1303, 1305, 1307, 1309, 1312, 1315, 1316, 1317, 1318, 1323, 1330, 1331, 1340, 1350, 1364, 1367ms"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "koukun0120@gmail.com",
            "name": "Kazuki Yamada",
            "username": "yamadashy"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "e651b10e10a2b7af9a0b470e2c3448c4422b7e56",
          "message": "Merge pull request #1833 from yamadashy/renovate/browser-non-major-dependencies\n\nchore(deps): update dependency sharp to ^0.35.4",
          "timestamp": "2026-09-05T17:04:18+09:00",
          "tree_id": "d1e69283c744cccbb96bb7197f06885d45fb90b5",
          "url": "https://github.com/yamadashy/repomix/commit/e651b10e10a2b7af9a0b470e2c3448c4422b7e56"
        },
        "date": 1788595562106,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "Repomix Pack (macOS)",
            "value": 787,
            "range": "±258",
            "unit": "ms",
            "extra": "Median of 30 runs\nQ1: 713ms, Q3: 971ms\nAll times: 614, 635, 650, 660, 678, 683, 709, 713, 720, 729, 749, 758, 759, 760, 772, 787, 842, 848, 853, 890, 894, 943, 971, 1014, 1018, 1047, 1145, 1158, 1310, 1373ms"
          },
          {
            "name": "Repomix Pack (Linux)",
            "value": 967,
            "range": "±25",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 959ms, Q3: 984ms\nAll times: 951, 951, 954, 955, 955, 959, 960, 962, 963, 966, 967, 968, 968, 975, 984, 984, 990, 990, 1009, 1015ms"
          },
          {
            "name": "Repomix Pack (Windows)",
            "value": 887,
            "range": "±24",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 879ms, Q3: 903ms\nAll times: 872, 873, 874, 875, 878, 879, 880, 882, 884, 885, 887, 887, 895, 896, 902, 903, 913, 926, 951, 1015ms"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "koukun0120@gmail.com",
            "name": "Kazuki Yamada",
            "username": "yamadashy"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "1bae373e384ca0e5b3be6c3feee2e5d13773e8a8",
          "message": "Merge pull request #1835 from yamadashy/renovate/root-non-major-dependencies\n\nfix(deps): update root non-major dependencies",
          "timestamp": "2026-09-05T17:04:39+09:00",
          "tree_id": "f1283567e3ac81e56960ea6359bf8507b6fa955f",
          "url": "https://github.com/yamadashy/repomix/commit/1bae373e384ca0e5b3be6c3feee2e5d13773e8a8"
        },
        "date": 1788595694642,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "Repomix Pack (macOS)",
            "value": 736,
            "range": "±220",
            "unit": "ms",
            "extra": "Median of 30 runs\nQ1: 656ms, Q3: 876ms\nAll times: 591, 593, 622, 623, 628, 637, 650, 656, 664, 673, 679, 682, 695, 698, 699, 736, 737, 757, 788, 806, 807, 817, 876, 878, 887, 910, 917, 933, 936, 969ms"
          },
          {
            "name": "Repomix Pack (Linux)",
            "value": 963,
            "range": "±77",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 944ms, Q3: 1021ms\nAll times: 931, 932, 932, 940, 940, 944, 945, 948, 949, 954, 963, 964, 968, 970, 975, 1021, 1023, 1074, 1076, 1107ms"
          },
          {
            "name": "Repomix Pack (Windows)",
            "value": 1368,
            "range": "±20",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 1359ms, Q3: 1379ms\nAll times: 1330, 1337, 1347, 1357, 1359, 1359, 1362, 1363, 1367, 1368, 1368, 1372, 1374, 1374, 1374, 1379, 1389, 1390, 1393, 1427ms"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "koukun0120@gmail.com",
            "name": "Kazuki Yamada",
            "username": "yamadashy"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "fd7231ed0554260c8de13e19d064696c4ac5b2ce",
          "message": "Merge pull request #1838 from yamadashy/renovate/root-non-major-dependencies\n\nfix(deps): update root non-major dependencies",
          "timestamp": "2026-09-07T21:53:45+09:00",
          "tree_id": "6ff4fc2f1c924988eaf7786d7fa3f00e0914a56b",
          "url": "https://github.com/yamadashy/repomix/commit/fd7231ed0554260c8de13e19d064696c4ac5b2ce"
        },
        "date": 1788785761624,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "Repomix Pack (macOS)",
            "value": 1136,
            "range": "±148",
            "unit": "ms",
            "extra": "Median of 30 runs\nQ1: 1055ms, Q3: 1203ms\nAll times: 962, 975, 991, 1018, 1034, 1038, 1041, 1055, 1056, 1060, 1065, 1080, 1115, 1126, 1126, 1136, 1137, 1153, 1172, 1184, 1187, 1193, 1203, 1214, 1252, 1272, 1305, 1337, 1345, 1576ms"
          },
          {
            "name": "Repomix Pack (Linux)",
            "value": 947,
            "range": "±16",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 940ms, Q3: 956ms\nAll times: 926, 929, 932, 934, 937, 940, 940, 941, 944, 945, 947, 949, 951, 952, 954, 956, 958, 961, 975, 978ms"
          },
          {
            "name": "Repomix Pack (Windows)",
            "value": 1245,
            "range": "±44",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 1229ms, Q3: 1273ms\nAll times: 1222, 1223, 1225, 1225, 1228, 1229, 1230, 1233, 1236, 1239, 1245, 1247, 1247, 1247, 1268, 1273, 1316, 1358, 1592, 1754ms"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "koukun0120@gmail.com",
            "name": "Kazuki Yamada",
            "username": "yamadashy"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "46a00e92c2196d67f1c81c6b5552349df801ea5b",
          "message": "Merge pull request #1839 from yamadashy/renovate/browser-non-major-dependencies\n\nchore(deps): update dependency tsx to ^4.23.13",
          "timestamp": "2026-09-07T21:53:55+09:00",
          "tree_id": "2c3fd40d287cb2a0d1beb85e28276b06603aa4ce",
          "url": "https://github.com/yamadashy/repomix/commit/46a00e92c2196d67f1c81c6b5552349df801ea5b"
        },
        "date": 1788785859336,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "Repomix Pack (macOS)",
            "value": 911,
            "range": "±87",
            "unit": "ms",
            "extra": "Median of 30 runs\nQ1: 867ms, Q3: 954ms\nAll times: 750, 831, 843, 856, 863, 863, 864, 867, 880, 881, 891, 898, 900, 908, 911, 911, 944, 948, 948, 950, 951, 952, 954, 956, 972, 979, 1007, 1023, 1025, 1042ms"
          },
          {
            "name": "Repomix Pack (Linux)",
            "value": 880,
            "range": "±11",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 875ms, Q3: 886ms\nAll times: 860, 866, 867, 872, 872, 875, 876, 876, 879, 879, 880, 880, 881, 882, 886, 886, 894, 895, 913, 944ms"
          },
          {
            "name": "Repomix Pack (Windows)",
            "value": 1329,
            "range": "±24",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 1309ms, Q3: 1333ms\nAll times: 1286, 1296, 1302, 1303, 1307, 1309, 1312, 1314, 1316, 1321, 1329, 1329, 1330, 1330, 1333, 1333, 1343, 1349, 1350, 1357ms"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "koukun0120@gmail.com",
            "name": "Kazuki Yamada",
            "username": "yamadashy"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "cddb97f85dd6de6b865c51b4fce605496f08b38d",
          "message": "Merge pull request #1843 from yamadashy/dependabot/npm_and_yarn/npm_and_yarn-84d9d40eaa\n\nchore(deps): bump the npm_and_yarn group across 2 directories with 3 updates",
          "timestamp": "2026-09-11T00:07:14+09:00",
          "tree_id": "8b9e5c41b8d450dafb763b58c54e5d21c68d88a2",
          "url": "https://github.com/yamadashy/repomix/commit/cddb97f85dd6de6b865c51b4fce605496f08b38d"
        },
        "date": 1789052930956,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "Repomix Pack (macOS)",
            "value": 991,
            "range": "±278",
            "unit": "ms",
            "extra": "Median of 30 runs\nQ1: 865ms, Q3: 1143ms\nAll times: 622, 715, 776, 798, 823, 843, 860, 865, 896, 932, 935, 945, 964, 973, 974, 991, 1065, 1067, 1089, 1094, 1102, 1123, 1143, 1156, 1165, 1167, 1186, 1300, 1415, 1439ms"
          },
          {
            "name": "Repomix Pack (Linux)",
            "value": 893,
            "range": "±37",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 880ms, Q3: 917ms\nAll times: 876, 877, 877, 878, 878, 880, 882, 883, 887, 892, 893, 896, 897, 900, 900, 917, 1006, 1010, 1034, 1047ms"
          },
          {
            "name": "Repomix Pack (Windows)",
            "value": 1399,
            "range": "±14",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 1394ms, Q3: 1408ms\nAll times: 1367, 1387, 1388, 1388, 1391, 1394, 1395, 1395, 1396, 1396, 1399, 1400, 1401, 1402, 1406, 1408, 1408, 1411, 1412, 1421ms"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "koukun0120@gmail.com",
            "name": "Kazuki Yamada",
            "username": "yamadashy"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "294bac3632437a446b23ec6d8e69e9ed282b408c",
          "message": "Merge pull request #1845 from yamadashy/renovate/browser-non-major-dependencies\n\nchore(deps): update dependency @types/chrome to ^0.2.8",
          "timestamp": "2026-09-12T23:14:38+09:00",
          "tree_id": "45b5dc6a1866f0d2beb60ff77046edd9147857df",
          "url": "https://github.com/yamadashy/repomix/commit/294bac3632437a446b23ec6d8e69e9ed282b408c"
        },
        "date": 1789222658011,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "Repomix Pack (macOS)",
            "value": 868,
            "range": "±153",
            "unit": "ms",
            "extra": "Median of 30 runs\nQ1: 787ms, Q3: 940ms\nAll times: 676, 723, 737, 744, 755, 761, 771, 787, 798, 815, 818, 820, 821, 838, 866, 868, 871, 872, 887, 908, 926, 928, 940, 943, 956, 984, 993, 994, 1016, 1021ms"
          },
          {
            "name": "Repomix Pack (Linux)",
            "value": 980,
            "range": "±24",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 972ms, Q3: 996ms\nAll times: 948, 949, 952, 960, 970, 972, 975, 975, 977, 977, 980, 987, 989, 991, 994, 996, 997, 998, 1019, 1021ms"
          },
          {
            "name": "Repomix Pack (Windows)",
            "value": 915,
            "range": "±10",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 911ms, Q3: 921ms\nAll times: 901, 903, 905, 908, 909, 911, 912, 913, 914, 915, 915, 916, 917, 919, 920, 921, 935, 935, 937, 940ms"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "koukun0120@gmail.com",
            "name": "Kazuki Yamada",
            "username": "yamadashy"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "8a52b98f2b7ab8508fa77c0b5b469b0e84e5d36b",
          "message": "Merge pull request #1847 from yamadashy/renovate/root-non-major-dependencies\n\nchore(deps): update root non-major dependencies",
          "timestamp": "2026-09-12T23:14:46+09:00",
          "tree_id": "1841b65a010f3c386da9ca169ca531bb91d11d73",
          "url": "https://github.com/yamadashy/repomix/commit/8a52b98f2b7ab8508fa77c0b5b469b0e84e5d36b"
        },
        "date": 1789222750218,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "Repomix Pack (macOS)",
            "value": 793,
            "range": "±176",
            "unit": "ms",
            "extra": "Median of 30 runs\nQ1: 669ms, Q3: 845ms\nAll times: 576, 590, 627, 634, 642, 648, 649, 669, 707, 711, 717, 730, 738, 782, 786, 793, 811, 812, 831, 838, 840, 843, 845, 847, 855, 863, 864, 876, 923, 974ms"
          },
          {
            "name": "Repomix Pack (Linux)",
            "value": 943,
            "range": "±22",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 934ms, Q3: 956ms\nAll times: 924, 928, 929, 933, 933, 934, 934, 934, 935, 938, 943, 947, 950, 954, 956, 956, 965, 968, 971, 973ms"
          },
          {
            "name": "Repomix Pack (Windows)",
            "value": 1328,
            "range": "±19",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 1321ms, Q3: 1340ms\nAll times: 1295, 1303, 1308, 1311, 1315, 1321, 1321, 1322, 1326, 1327, 1328, 1330, 1331, 1331, 1334, 1340, 1350, 1363, 1499, 1694ms"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "koukun0120@gmail.com",
            "name": "Kazuki Yamada",
            "username": "yamadashy"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "e078b48ca9ad8cc432b2eeaa26f08150c2bbec67",
          "message": "Merge pull request #1849 from yamadashy/renovate/major-browser-major-dependencies\n\nchore(deps): update dependency vitest to v5",
          "timestamp": "2026-09-12T23:51:39+09:00",
          "tree_id": "c52d3c88b736f5ff700a2277461a11a92b78324c",
          "url": "https://github.com/yamadashy/repomix/commit/e078b48ca9ad8cc432b2eeaa26f08150c2bbec67"
        },
        "date": 1789224884229,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "Repomix Pack (macOS)",
            "value": 674,
            "range": "±188",
            "unit": "ms",
            "extra": "Median of 30 runs\nQ1: 613ms, Q3: 801ms\nAll times: 576, 591, 598, 602, 604, 608, 611, 613, 619, 621, 626, 638, 652, 665, 669, 674, 682, 689, 704, 738, 745, 751, 801, 814, 831, 855, 927, 929, 953, 1019ms"
          },
          {
            "name": "Repomix Pack (Linux)",
            "value": 951,
            "range": "±15",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 944ms, Q3: 959ms\nAll times: 933, 933, 936, 939, 941, 944, 945, 946, 946, 948, 951, 952, 953, 953, 953, 959, 960, 964, 964, 965ms"
          },
          {
            "name": "Repomix Pack (Windows)",
            "value": 1373,
            "range": "±28",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 1359ms, Q3: 1387ms\nAll times: 1315, 1340, 1343, 1344, 1347, 1359, 1361, 1368, 1369, 1372, 1373, 1374, 1378, 1379, 1382, 1387, 1390, 1393, 1398, 1398ms"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "koukun0120@gmail.com",
            "name": "Kazuki Yamada",
            "username": "yamadashy"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "cbd5a16c3f7b3ac213de9dabce189c2994c023fe",
          "message": "Merge pull request #1851 from yamadashy/renovate/major-root-major-dependencies\n\nchore(deps): update root major dependencies to v5",
          "timestamp": "2026-09-12T23:52:05+09:00",
          "tree_id": "8dc0b29eb7ad665593951b7b20197e0a9ad65a61",
          "url": "https://github.com/yamadashy/repomix/commit/cbd5a16c3f7b3ac213de9dabce189c2994c023fe"
        },
        "date": 1789225074708,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "Repomix Pack (macOS)",
            "value": 905,
            "range": "±197",
            "unit": "ms",
            "extra": "Median of 30 runs\nQ1: 804ms, Q3: 1001ms\nAll times: 671, 737, 742, 747, 771, 772, 789, 804, 832, 845, 845, 882, 883, 885, 905, 905, 914, 920, 929, 930, 965, 971, 1001, 1015, 1043, 1044, 1078, 1090, 1127, 1170ms"
          },
          {
            "name": "Repomix Pack (Linux)",
            "value": 927,
            "range": "±28",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 908ms, Q3: 936ms\nAll times: 901, 903, 903, 903, 908, 908, 913, 914, 919, 920, 927, 928, 929, 931, 933, 936, 937, 941, 951, 1010ms"
          },
          {
            "name": "Repomix Pack (Windows)",
            "value": 1249,
            "range": "±22",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 1237ms, Q3: 1259ms\nAll times: 1222, 1230, 1231, 1234, 1237, 1237, 1238, 1238, 1242, 1244, 1249, 1249, 1250, 1257, 1258, 1259, 1268, 1269, 1291, 1300ms"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "koukun0120@gmail.com",
            "name": "Kazuki Yamada",
            "username": "yamadashy"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "9c59aea08afadb901ec2f6c1635dbe8ad6b3fbd6",
          "message": "Merge pull request #1852 from yamadashy/ci/self-repository-uses\n\nchore(ci): Use self-repository syntax for in-repo action references",
          "timestamp": "2026-09-13T00:06:23+09:00",
          "tree_id": "3569b5d2311aae276654741ce4bf8cb7153e61af",
          "url": "https://github.com/yamadashy/repomix/commit/9c59aea08afadb901ec2f6c1635dbe8ad6b3fbd6"
        },
        "date": 1789225693202,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "Repomix Pack (macOS)",
            "value": 848,
            "range": "±130",
            "unit": "ms",
            "extra": "Median of 30 runs\nQ1: 769ms, Q3: 899ms\nAll times: 702, 704, 726, 735, 755, 760, 765, 769, 790, 791, 803, 809, 812, 846, 847, 848, 860, 864, 868, 868, 873, 879, 899, 900, 915, 921, 922, 962, 969, 1001ms"
          },
          {
            "name": "Repomix Pack (Linux)",
            "value": 962,
            "range": "±21",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 959ms, Q3: 980ms\nAll times: 933, 946, 950, 951, 954, 959, 959, 960, 962, 962, 962, 964, 970, 973, 979, 980, 980, 985, 1091, 1094ms"
          },
          {
            "name": "Repomix Pack (Windows)",
            "value": 1115,
            "range": "±22",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 1098ms, Q3: 1120ms\nAll times: 1090, 1090, 1091, 1092, 1093, 1098, 1100, 1103, 1105, 1110, 1115, 1115, 1117, 1118, 1118, 1120, 1121, 1128, 1139, 1167ms"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "koukun0120@gmail.com",
            "name": "Kazuki Yamada",
            "username": "yamadashy"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "4788909d62d6f6236627a9ba464ab8f8b9ad1c94",
          "message": "Merge pull request #1846 from yamadashy/renovate/github-actions-non-major-dependencies\n\nchore(deps): update github-actions non-major dependencies",
          "timestamp": "2026-09-13T00:12:03+09:00",
          "tree_id": "9c298f4aa02fab2a02916e0056e8816b8a926059",
          "url": "https://github.com/yamadashy/repomix/commit/4788909d62d6f6236627a9ba464ab8f8b9ad1c94"
        },
        "date": 1789226013457,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "Repomix Pack (macOS)",
            "value": 785,
            "range": "±132",
            "unit": "ms",
            "extra": "Median of 30 runs\nQ1: 729ms, Q3: 861ms\nAll times: 611, 621, 632, 655, 663, 691, 718, 729, 743, 751, 754, 755, 755, 769, 769, 785, 809, 810, 811, 811, 820, 829, 861, 871, 895, 947, 951, 974, 989, 1247ms"
          },
          {
            "name": "Repomix Pack (Linux)",
            "value": 962,
            "range": "±39",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 936ms, Q3: 975ms\nAll times: 928, 932, 934, 935, 936, 936, 950, 955, 956, 960, 962, 963, 969, 970, 974, 975, 986, 997, 1103, 1128ms"
          },
          {
            "name": "Repomix Pack (Windows)",
            "value": 1322,
            "range": "±21",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 1313ms, Q3: 1334ms\nAll times: 1293, 1295, 1296, 1308, 1310, 1313, 1316, 1317, 1318, 1319, 1322, 1325, 1329, 1330, 1331, 1334, 1334, 1335, 1338, 1351ms"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "koukun0120@gmail.com",
            "name": "Kazuki Yamada",
            "username": "yamadashy"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "0fe26d52cb9cf6699868f0220df57023df4e69f8",
          "message": "Merge pull request #1844 from yamadashy/dependabot/npm_and_yarn/npm_and_yarn-fff8b20380\n\nchore(deps): bump the npm_and_yarn group across 2 directories with 1 update",
          "timestamp": "2026-09-13T15:27:53+09:00",
          "tree_id": "e7fe3a53b522223686ea484e41ad692055aee610",
          "url": "https://github.com/yamadashy/repomix/commit/0fe26d52cb9cf6699868f0220df57023df4e69f8"
        },
        "date": 1789280988174,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "Repomix Pack (macOS)",
            "value": 835,
            "range": "±82",
            "unit": "ms",
            "extra": "Median of 30 runs\nQ1: 800ms, Q3: 882ms\nAll times: 768, 776, 778, 790, 791, 794, 797, 800, 804, 805, 807, 807, 810, 811, 823, 835, 836, 856, 858, 861, 866, 874, 882, 884, 915, 916, 930, 937, 997, 1029ms"
          },
          {
            "name": "Repomix Pack (Linux)",
            "value": 723,
            "range": "±103",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 702ms, Q3: 805ms\nAll times: 677, 681, 686, 695, 696, 702, 709, 713, 716, 719, 723, 725, 725, 771, 772, 805, 806, 807, 818, 827ms"
          },
          {
            "name": "Repomix Pack (Windows)",
            "value": 1371,
            "range": "±16",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 1365ms, Q3: 1381ms\nAll times: 1346, 1353, 1354, 1354, 1358, 1365, 1366, 1366, 1367, 1370, 1371, 1373, 1377, 1377, 1378, 1381, 1382, 1390, 1391, 1412ms"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "koukun0120@gmail.com",
            "name": "Kazuki Yamada",
            "username": "yamadashy"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "2feafaed0509386137922888e3d59fcfec491053",
          "message": "Merge pull request #1854 from yamadashy/renovate/github-actions-non-major-dependencies\n\nchore(deps): update anthropics/claude-code-action action to v1.0.217",
          "timestamp": "2026-09-13T15:38:24+09:00",
          "tree_id": "f9cf4dcbfbcc2ebe537aa14763cfc1c247e30c9c",
          "url": "https://github.com/yamadashy/repomix/commit/2feafaed0509386137922888e3d59fcfec491053"
        },
        "date": 1789281599285,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "Repomix Pack (macOS)",
            "value": 833,
            "range": "±67",
            "unit": "ms",
            "extra": "Median of 30 runs\nQ1: 791ms, Q3: 858ms\nAll times: 754, 773, 779, 780, 784, 789, 790, 791, 793, 802, 803, 817, 818, 825, 827, 833, 833, 835, 847, 852, 854, 855, 858, 858, 860, 866, 876, 889, 946, 959ms"
          },
          {
            "name": "Repomix Pack (Linux)",
            "value": 617,
            "range": "±15",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 611ms, Q3: 626ms\nAll times: 602, 605, 608, 611, 611, 611, 611, 612, 614, 615, 617, 622, 622, 623, 625, 626, 627, 639, 643, 658ms"
          },
          {
            "name": "Repomix Pack (Windows)",
            "value": 1352,
            "range": "±21",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 1343ms, Q3: 1364ms\nAll times: 1314, 1326, 1334, 1334, 1340, 1343, 1345, 1346, 1348, 1350, 1352, 1353, 1353, 1356, 1361, 1364, 1365, 1371, 1386, 1402ms"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "koukun0120@gmail.com",
            "name": "Kazuki Yamada",
            "username": "yamadashy"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "6c5ead0d2b83911d4284be9f3424e7381ae44763",
          "message": "Merge pull request #1853 from yamadashy/renovate/browser-non-major-dependencies\n\nchore(deps): update dependency @types/chrome to ^0.2.9",
          "timestamp": "2026-09-13T15:38:37+09:00",
          "tree_id": "54eaf05dcdddf487be7a7a4232eeaf37a0a5744d",
          "url": "https://github.com/yamadashy/repomix/commit/6c5ead0d2b83911d4284be9f3424e7381ae44763"
        },
        "date": 1789281694737,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "Repomix Pack (macOS)",
            "value": 903,
            "range": "±123",
            "unit": "ms",
            "extra": "Median of 30 runs\nQ1: 833ms, Q3: 956ms\nAll times: 811, 816, 829, 829, 829, 831, 832, 833, 834, 846, 865, 870, 871, 873, 887, 903, 904, 915, 916, 922, 931, 941, 956, 967, 986, 998, 1054, 1087, 1101, 1223ms"
          },
          {
            "name": "Repomix Pack (Linux)",
            "value": 743,
            "range": "±28",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 742ms, Q3: 770ms\nAll times: 718, 723, 735, 736, 738, 742, 742, 742, 743, 743, 743, 743, 746, 750, 767, 770, 773, 785, 797, 836ms"
          },
          {
            "name": "Repomix Pack (Windows)",
            "value": 1333,
            "range": "±24",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 1328ms, Q3: 1352ms\nAll times: 1309, 1317, 1322, 1325, 1325, 1328, 1328, 1330, 1331, 1332, 1333, 1340, 1348, 1351, 1352, 1352, 1359, 1363, 1363, 1422ms"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "koukun0120@gmail.com",
            "name": "Kazuki Yamada",
            "username": "yamadashy"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "fb93d28ab6b7e0dfdf049d9def94e66437578a83",
          "message": "Merge pull request #1855 from yamadashy/renovate/browser-non-major-dependencies\n\nchore(deps): update dependency @types/node to ^24.13.4",
          "timestamp": "2026-09-19T16:28:52+09:00",
          "tree_id": "671952bb040c32ebe356efe41360451379b09741",
          "url": "https://github.com/yamadashy/repomix/commit/fb93d28ab6b7e0dfdf049d9def94e66437578a83"
        },
        "date": 1789803044563,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "Repomix Pack (macOS)",
            "value": 1017,
            "range": "±299",
            "unit": "ms",
            "extra": "Median of 30 runs\nQ1: 816ms, Q3: 1115ms\nAll times: 683, 702, 728, 736, 758, 770, 799, 816, 844, 880, 957, 959, 966, 967, 1004, 1017, 1023, 1024, 1026, 1085, 1098, 1113, 1115, 1116, 1130, 1142, 1166, 1195, 1276, 1389ms"
          },
          {
            "name": "Repomix Pack (Linux)",
            "value": 794,
            "range": "±37",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 776ms, Q3: 813ms\nAll times: 749, 758, 758, 766, 767, 776, 781, 783, 789, 790, 794, 797, 801, 805, 811, 813, 818, 887, 890, 897ms"
          },
          {
            "name": "Repomix Pack (Windows)",
            "value": 1347,
            "range": "±26",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 1337ms, Q3: 1363ms\nAll times: 1322, 1324, 1329, 1329, 1334, 1337, 1338, 1340, 1341, 1346, 1347, 1348, 1352, 1352, 1360, 1363, 1374, 1374, 1376, 1391ms"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "koukun0120@gmail.com",
            "name": "Kazuki Yamada",
            "username": "yamadashy"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "cd79783922d811e5dc5a6bcb663c780024f0610d",
          "message": "Merge pull request #1858 from yamadashy/renovate/root-non-major-dependencies\n\nfix(deps): update root non-major dependencies",
          "timestamp": "2026-09-19T16:29:28+09:00",
          "tree_id": "e37a68612176c088fa56e47e05830d364d703285",
          "url": "https://github.com/yamadashy/repomix/commit/cd79783922d811e5dc5a6bcb663c780024f0610d"
        },
        "date": 1789803196611,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "Repomix Pack (macOS)",
            "value": 760,
            "range": "±129",
            "unit": "ms",
            "extra": "Median of 30 runs\nQ1: 677ms, Q3: 806ms\nAll times: 632, 634, 637, 642, 669, 670, 671, 677, 723, 734, 749, 749, 750, 754, 756, 760, 765, 766, 769, 785, 789, 800, 806, 817, 832, 837, 842, 856, 972, 1073ms"
          },
          {
            "name": "Repomix Pack (Linux)",
            "value": 950,
            "range": "±63",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 932ms, Q3: 995ms\nAll times: 915, 920, 926, 930, 932, 932, 938, 939, 941, 943, 950, 962, 970, 982, 986, 995, 1071, 1077, 1080, 1094ms"
          },
          {
            "name": "Repomix Pack (Windows)",
            "value": 1244,
            "range": "±19",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 1238ms, Q3: 1257ms\nAll times: 1221, 1232, 1234, 1234, 1235, 1238, 1238, 1238, 1239, 1241, 1244, 1247, 1251, 1251, 1253, 1257, 1258, 1260, 1261, 1271ms"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "koukun0120@gmail.com",
            "name": "Kazuki Yamada",
            "username": "yamadashy"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "23c5d67a069e5bff5e69bd4c60d8b146364129a5",
          "message": "Merge pull request #1820 from cyphercodes/fix/truncate-base64-data-uri-params\n\nfix(core): Preserve data URI parameters when truncating base64",
          "timestamp": "2026-09-20T01:21:09+09:00",
          "tree_id": "58c86cd7fc847506fcf5273c4e4e6ec6bee94742",
          "url": "https://github.com/yamadashy/repomix/commit/23c5d67a069e5bff5e69bd4c60d8b146364129a5"
        },
        "date": 1789834963405,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "Repomix Pack (macOS)",
            "value": 746,
            "range": "±166",
            "unit": "ms",
            "extra": "Median of 30 runs\nQ1: 670ms, Q3: 836ms\nAll times: 588, 589, 596, 610, 634, 647, 662, 670, 676, 687, 695, 697, 700, 714, 729, 746, 747, 750, 756, 771, 789, 821, 836, 837, 874, 900, 964, 972, 984, 1147ms"
          },
          {
            "name": "Repomix Pack (Linux)",
            "value": 940,
            "range": "±19",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 935ms, Q3: 954ms\nAll times: 924, 925, 927, 930, 932, 935, 935, 936, 936, 937, 940, 941, 946, 952, 953, 954, 957, 972, 975, 986ms"
          },
          {
            "name": "Repomix Pack (Windows)",
            "value": 971,
            "range": "±19",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 961ms, Q3: 980ms\nAll times: 948, 953, 957, 959, 960, 961, 962, 962, 963, 969, 971, 972, 972, 975, 977, 980, 981, 991, 1003, 1027ms"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "koukun0120@gmail.com",
            "name": "Kazuki Yamada",
            "username": "yamadashy"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "81b3e3cc60cabb49041b21091de620da9d2387eb",
          "message": "Merge pull request #1808 from Whxuan0701/fix/sub-byte-split-size\n\nfix(cli): Reject split sizes below one byte",
          "timestamp": "2026-09-20T01:30:36+09:00",
          "tree_id": "fb343d028994d5ce157673e8cd9f3a3addf624c7",
          "url": "https://github.com/yamadashy/repomix/commit/81b3e3cc60cabb49041b21091de620da9d2387eb"
        },
        "date": 1789835529088,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "Repomix Pack (macOS)",
            "value": 825,
            "range": "±142",
            "unit": "ms",
            "extra": "Median of 30 runs\nQ1: 739ms, Q3: 881ms\nAll times: 648, 709, 722, 727, 728, 735, 736, 739, 747, 761, 771, 772, 792, 814, 818, 825, 827, 847, 860, 868, 875, 878, 881, 884, 899, 908, 935, 952, 956, 1007ms"
          },
          {
            "name": "Repomix Pack (Linux)",
            "value": 942,
            "range": "±56",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 928ms, Q3: 984ms\nAll times: 911, 914, 916, 924, 927, 928, 931, 932, 934, 941, 942, 948, 953, 964, 983, 984, 1044, 1056, 1058, 1100ms"
          },
          {
            "name": "Repomix Pack (Windows)",
            "value": 917,
            "range": "±22",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 907ms, Q3: 929ms\nAll times: 885, 899, 899, 906, 907, 907, 910, 910, 910, 914, 917, 918, 920, 921, 929, 929, 929, 943, 944, 946ms"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "koukun0120@gmail.com",
            "name": "Kazuki Yamada",
            "username": "yamadashy"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "e9532187ee87c3ae9a380eb5be132ed8d30169f6",
          "message": "Merge pull request #1809 from Whxuan0701/fix/path-boundary-classification\n\nfix(cli): Respect directory boundaries when classifying paths",
          "timestamp": "2026-09-20T01:44:32+09:00",
          "tree_id": "bb175a325f3e150f28054e2453b619b1f5273205",
          "url": "https://github.com/yamadashy/repomix/commit/e9532187ee87c3ae9a380eb5be132ed8d30169f6"
        },
        "date": 1789836368267,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "Repomix Pack (macOS)",
            "value": 636,
            "range": "±110",
            "unit": "ms",
            "extra": "Median of 30 runs\nQ1: 578ms, Q3: 688ms\nAll times: 560, 563, 569, 572, 574, 575, 575, 578, 585, 587, 589, 591, 593, 633, 635, 636, 638, 655, 665, 683, 685, 686, 688, 701, 706, 734, 736, 737, 754, 798ms"
          },
          {
            "name": "Repomix Pack (Linux)",
            "value": 936,
            "range": "±29",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 925ms, Q3: 954ms\nAll times: 916, 916, 917, 919, 922, 925, 926, 928, 928, 931, 936, 936, 937, 946, 952, 954, 959, 968, 1045, 1077ms"
          },
          {
            "name": "Repomix Pack (Windows)",
            "value": 1360,
            "range": "±31",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 1344ms, Q3: 1375ms\nAll times: 1308, 1314, 1332, 1338, 1339, 1344, 1350, 1352, 1356, 1360, 1360, 1361, 1368, 1369, 1370, 1375, 1379, 1382, 1385, 1399ms"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "koukun0120@gmail.com",
            "name": "Kazuki Yamada",
            "username": "yamadashy"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "d449621c1d39c5c74695566ffe823e581e1f01e5",
          "message": "Merge pull request #1810 from Whxuan0701/fix/remote-skill-repository-name\n\nfix(skill): Derive repository names from GitHub URLs",
          "timestamp": "2026-09-20T01:51:59+09:00",
          "tree_id": "9f5f10c7e7c7a740e682a2f68a711ad8cf09b452",
          "url": "https://github.com/yamadashy/repomix/commit/d449621c1d39c5c74695566ffe823e581e1f01e5"
        },
        "date": 1789836812473,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "Repomix Pack (macOS)",
            "value": 617,
            "range": "±61",
            "unit": "ms",
            "extra": "Median of 30 runs\nQ1: 596ms, Q3: 657ms\nAll times: 576, 587, 590, 592, 594, 594, 595, 596, 596, 597, 600, 606, 611, 611, 611, 617, 617, 632, 633, 635, 636, 637, 657, 673, 686, 692, 705, 743, 746, 757ms"
          },
          {
            "name": "Repomix Pack (Linux)",
            "value": 708,
            "range": "±69",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 696ms, Q3: 765ms\nAll times: 682, 688, 691, 695, 695, 696, 699, 702, 705, 705, 708, 711, 715, 721, 747, 765, 804, 833, 858, 869ms"
          },
          {
            "name": "Repomix Pack (Windows)",
            "value": 1212,
            "range": "±31",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 1198ms, Q3: 1229ms\nAll times: 1183, 1186, 1190, 1192, 1197, 1198, 1200, 1206, 1209, 1210, 1212, 1218, 1218, 1219, 1222, 1229, 1230, 1231, 1232, 1321ms"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "koukun0120@gmail.com",
            "name": "Kazuki Yamada",
            "username": "yamadashy"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "0cb537b407d6d63aa5a32365288766540d920b51",
          "message": "Merge pull request #1822 from Elioooon/fix/split-output-directory-tree\n\nfix(output): scope split directory trees to each part",
          "timestamp": "2026-09-20T02:12:49+09:00",
          "tree_id": "49638a8bf43571effd1badc1bbc52d1cc73c03d2",
          "url": "https://github.com/yamadashy/repomix/commit/0cb537b407d6d63aa5a32365288766540d920b51"
        },
        "date": 1789838058858,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "Repomix Pack (macOS)",
            "value": 583,
            "range": "±29",
            "unit": "ms",
            "extra": "Median of 30 runs\nQ1: 575ms, Q3: 604ms\nAll times: 560, 561, 565, 567, 568, 572, 574, 575, 575, 576, 577, 578, 579, 581, 582, 583, 584, 585, 586, 595, 596, 601, 604, 613, 622, 641, 681, 681, 729, 743ms"
          },
          {
            "name": "Repomix Pack (Linux)",
            "value": 957,
            "range": "±27",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 938ms, Q3: 965ms\nAll times: 923, 928, 932, 936, 937, 938, 938, 941, 949, 949, 957, 958, 961, 961, 963, 965, 966, 973, 974, 1001ms"
          },
          {
            "name": "Repomix Pack (Windows)",
            "value": 1257,
            "range": "±25",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 1247ms, Q3: 1272ms\nAll times: 1216, 1233, 1234, 1243, 1244, 1247, 1248, 1250, 1250, 1255, 1257, 1259, 1259, 1260, 1261, 1272, 1273, 1274, 1297, 1313ms"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "koukun0120@gmail.com",
            "name": "Kazuki Yamada",
            "username": "yamadashy"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "f444a651f7cd1ce17aa290b5c0df9bc730f350ab",
          "message": "Merge pull request #1772 from serhiizghama/fix/remote-url-leading-special-char-names\n\nfix(core): accept explicit remote URLs whose repo name starts with a dot (e.g. .github)",
          "timestamp": "2026-09-20T02:17:29+09:00",
          "tree_id": "94e7e8ed61cae0353d209b598141c82b0d2af8c2",
          "url": "https://github.com/yamadashy/repomix/commit/f444a651f7cd1ce17aa290b5c0df9bc730f350ab"
        },
        "date": 1789838375398,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "Repomix Pack (macOS)",
            "value": 632,
            "range": "±86",
            "unit": "ms",
            "extra": "Median of 30 runs\nQ1: 607ms, Q3: 693ms\nAll times: 558, 566, 570, 590, 597, 597, 604, 607, 607, 609, 611, 625, 627, 627, 629, 632, 636, 636, 642, 652, 676, 689, 693, 708, 712, 726, 728, 731, 789, 797ms"
          },
          {
            "name": "Repomix Pack (Linux)",
            "value": 925,
            "range": "±20",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 913ms, Q3: 933ms\nAll times: 905, 908, 911, 912, 913, 913, 914, 916, 917, 924, 925, 925, 926, 927, 928, 933, 939, 946, 949, 951ms"
          },
          {
            "name": "Repomix Pack (Windows)",
            "value": 718,
            "range": "±27",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 707ms, Q3: 734ms\nAll times: 685, 703, 705, 706, 707, 707, 708, 708, 710, 718, 718, 721, 721, 722, 725, 734, 739, 742, 744, 807ms"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "koukun0120@gmail.com",
            "name": "Kazuki Yamada",
            "username": "yamadashy"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "d80c7d16d257a6f0734ef571528fee17a9b4e279",
          "message": "Merge pull request #1749 from serhiizghama/fix/full-directory-structure-drops-noninc-files\n\nfix(output): keep non-included files in --include-full-directory-structure tree",
          "timestamp": "2026-09-20T16:27:59+09:00",
          "tree_id": "f8e088b66d2c17be03418991afc7b257c229e924",
          "url": "https://github.com/yamadashy/repomix/commit/d80c7d16d257a6f0734ef571528fee17a9b4e279"
        },
        "date": 1789889352450,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "Repomix Pack (macOS)",
            "value": 566,
            "range": "±51",
            "unit": "ms",
            "extra": "Median of 30 runs\nQ1: 550ms, Q3: 601ms\nAll times: 534, 535, 541, 543, 543, 545, 547, 550, 553, 554, 554, 557, 563, 564, 566, 566, 567, 569, 578, 580, 598, 598, 601, 624, 629, 643, 672, 696, 725, 970ms"
          },
          {
            "name": "Repomix Pack (Linux)",
            "value": 883,
            "range": "±14",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 876ms, Q3: 890ms\nAll times: 862, 866, 869, 875, 876, 876, 877, 878, 879, 880, 883, 884, 884, 888, 890, 890, 894, 905, 912, 959ms"
          },
          {
            "name": "Repomix Pack (Windows)",
            "value": 743,
            "range": "±62",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 715ms, Q3: 777ms\nAll times: 683, 695, 696, 710, 713, 715, 719, 730, 731, 732, 743, 747, 747, 756, 762, 777, 816, 849, 851, 867ms"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "koukun0120@gmail.com",
            "name": "Kazuki Yamada",
            "username": "yamadashy"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "0aed3afb03349b0b22fb00a2bdc4583f8c7a94cd",
          "message": "Merge pull request #1752 from serhiizghama/fix/shell-yaml-hash-comment-boundary\n\nfix(core): don't strip shell/YAML # unless it starts a comment",
          "timestamp": "2026-09-20T22:54:27+09:00",
          "tree_id": "d91318664b7a101187f8a2605990eb6f11f1cf0b",
          "url": "https://github.com/yamadashy/repomix/commit/0aed3afb03349b0b22fb00a2bdc4583f8c7a94cd"
        },
        "date": 1789912569920,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "Repomix Pack (macOS)",
            "value": 988,
            "range": "±263",
            "unit": "ms",
            "extra": "Median of 30 runs\nQ1: 812ms, Q3: 1075ms\nAll times: 714, 767, 769, 784, 791, 793, 803, 812, 816, 829, 870, 889, 902, 953, 970, 988, 1012, 1013, 1014, 1030, 1047, 1067, 1075, 1129, 1141, 1174, 1189, 1191, 1238, 1359ms"
          },
          {
            "name": "Repomix Pack (Linux)",
            "value": 615,
            "range": "±34",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 608ms, Q3: 642ms\nAll times: 596, 598, 601, 601, 602, 608, 609, 611, 611, 613, 615, 622, 624, 631, 637, 642, 660, 674, 676, 698ms"
          },
          {
            "name": "Repomix Pack (Windows)",
            "value": 1314,
            "range": "±30",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 1301ms, Q3: 1331ms\nAll times: 1294, 1294, 1295, 1298, 1299, 1301, 1305, 1306, 1310, 1311, 1314, 1324, 1325, 1325, 1326, 1331, 1337, 1337, 1340, 1376ms"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "koukun0120@gmail.com",
            "name": "Kazuki Yamada",
            "username": "yamadashy"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "faba25a68ddebc23373590fbeb233ade99391ff3",
          "message": "Merge pull request #1860 from yamadashy/renovate/github-actions-non-major-dependencies\n\nchore(deps): update anthropics/claude-code-action action to v1.0.223",
          "timestamp": "2026-09-20T23:27:14+09:00",
          "tree_id": "f115919a2f366bc2b7e45a00963e18d332684a1f",
          "url": "https://github.com/yamadashy/repomix/commit/faba25a68ddebc23373590fbeb233ade99391ff3"
        },
        "date": 1789914521069,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "Repomix Pack (macOS)",
            "value": 880,
            "range": "±94",
            "unit": "ms",
            "extra": "Median of 30 runs\nQ1: 860ms, Q3: 954ms\nAll times: 786, 809, 815, 837, 849, 853, 857, 860, 863, 865, 865, 872, 874, 875, 875, 880, 889, 899, 905, 920, 937, 945, 954, 964, 965, 969, 989, 1006, 1103, 1106ms"
          },
          {
            "name": "Repomix Pack (Linux)",
            "value": 847,
            "range": "±39",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 841ms, Q3: 880ms\nAll times: 821, 823, 825, 839, 840, 841, 845, 846, 846, 846, 847, 849, 860, 860, 875, 880, 885, 905, 977, 987ms"
          },
          {
            "name": "Repomix Pack (Windows)",
            "value": 1304,
            "range": "±15",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 1296ms, Q3: 1311ms\nAll times: 1280, 1283, 1284, 1295, 1295, 1296, 1296, 1301, 1302, 1303, 1304, 1304, 1308, 1309, 1311, 1311, 1315, 1322, 1329, 1358ms"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "koukun0120@gmail.com",
            "name": "Kazuki Yamada",
            "username": "yamadashy"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "9f01703a750ec5bfb808a00a93ac2e81ed67df6e",
          "message": "Merge pull request #1861 from yamadashy/renovate/root-non-major-dependencies\n\nfix(deps): update root non-major dependencies",
          "timestamp": "2026-09-20T23:27:19+09:00",
          "tree_id": "31d9b628993ffff6bc7fef045bd5ac18c4bba2b6",
          "url": "https://github.com/yamadashy/repomix/commit/9f01703a750ec5bfb808a00a93ac2e81ed67df6e"
        },
        "date": 1789914618751,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "Repomix Pack (macOS)",
            "value": 617,
            "range": "±49",
            "unit": "ms",
            "extra": "Median of 30 runs\nQ1: 608ms, Q3: 657ms\nAll times: 598, 600, 602, 602, 603, 606, 607, 608, 609, 609, 609, 612, 612, 614, 616, 617, 618, 624, 637, 643, 649, 656, 657, 664, 665, 669, 671, 691, 708, 709ms"
          },
          {
            "name": "Repomix Pack (Linux)",
            "value": 912,
            "range": "±24",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 906ms, Q3: 930ms\nAll times: 889, 895, 901, 902, 902, 906, 910, 911, 911, 911, 912, 912, 915, 919, 919, 930, 930, 932, 938, 941ms"
          },
          {
            "name": "Repomix Pack (Windows)",
            "value": 1296,
            "range": "±16",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 1290ms, Q3: 1306ms\nAll times: 1268, 1271, 1272, 1286, 1286, 1290, 1291, 1291, 1296, 1296, 1296, 1299, 1300, 1301, 1303, 1306, 1306, 1313, 1315, 1317ms"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "koukun0120@gmail.com",
            "name": "Kazuki Yamada",
            "username": "yamadashy"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "254391174d13648942a2828ed4dd5fff9f8950e4",
          "message": "Merge commit from fork\n\nfix(security): Neutralize untrusted repo git config in log and diff subprocesses",
          "timestamp": "2026-09-21T14:43:31+09:00",
          "tree_id": "1bd90d70481cc33f4a25774ce1d8f32183aa9dbc",
          "url": "https://github.com/yamadashy/repomix/commit/254391174d13648942a2828ed4dd5fff9f8950e4"
        },
        "date": 1789969510152,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "Repomix Pack (macOS)",
            "value": 726,
            "range": "±135",
            "unit": "ms",
            "extra": "Median of 30 runs\nQ1: 643ms, Q3: 778ms\nAll times: 565, 581, 617, 622, 631, 632, 635, 643, 654, 673, 680, 681, 687, 698, 723, 726, 734, 739, 750, 764, 767, 772, 778, 839, 875, 887, 896, 899, 905, 1087ms"
          },
          {
            "name": "Repomix Pack (Linux)",
            "value": 697,
            "range": "±24",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 694ms, Q3: 718ms\nAll times: 680, 684, 688, 690, 690, 694, 695, 695, 695, 696, 697, 698, 704, 707, 709, 718, 724, 786, 804, 812ms"
          },
          {
            "name": "Repomix Pack (Windows)",
            "value": 957,
            "range": "±18",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 950ms, Q3: 968ms\nAll times: 932, 934, 935, 946, 947, 950, 953, 954, 955, 955, 957, 957, 960, 960, 965, 968, 969, 971, 972, 1034ms"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "koukun0120@gmail.com",
            "name": "Kazuki Yamada",
            "username": "yamadashy"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "80b4280a9196feace092fc672dfe2b5fac62ef08",
          "message": "Merge pull request #1883 from yamadashy/chore/release-1.18.1\n\nchore(release): Bump version to 1.18.1",
          "timestamp": "2026-09-21T15:09:54+09:00",
          "tree_id": "1f0715881690ce73eeba6043757ddc80f2e59217",
          "url": "https://github.com/yamadashy/repomix/commit/80b4280a9196feace092fc672dfe2b5fac62ef08"
        },
        "date": 1789971087708,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "Repomix Pack (macOS)",
            "value": 978,
            "range": "±166",
            "unit": "ms",
            "extra": "Median of 30 runs\nQ1: 870ms, Q3: 1036ms\nAll times: 745, 766, 769, 770, 785, 818, 866, 870, 875, 884, 890, 905, 949, 960, 972, 978, 982, 994, 1014, 1019, 1019, 1027, 1036, 1036, 1082, 1124, 1135, 1178, 1189, 1244ms"
          },
          {
            "name": "Repomix Pack (Linux)",
            "value": 879,
            "range": "±26",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 869ms, Q3: 895ms\nAll times: 855, 858, 865, 866, 867, 869, 869, 873, 877, 878, 879, 882, 884, 885, 889, 895, 943, 975, 1006, 1057ms"
          },
          {
            "name": "Repomix Pack (Windows)",
            "value": 1279,
            "range": "±14",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 1270ms, Q3: 1284ms\nAll times: 1240, 1245, 1260, 1260, 1265, 1270, 1273, 1273, 1276, 1278, 1279, 1279, 1279, 1279, 1280, 1284, 1292, 1295, 1307, 1311ms"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "koukun0120@gmail.com",
            "name": "Kazuki Yamada",
            "username": "yamadashy"
          },
          "committer": {
            "email": "koukun0120@gmail.com",
            "name": "Kazuki Yamada",
            "username": "yamadashy"
          },
          "distinct": true,
          "id": "71b72296db7bdd615a13120573929138fa67b4c5",
          "message": "docs(release): Add v1.18.1 release notes\n\nCo-Authored-By: Claude Fable 5.1 <noreply@anthropic.com>",
          "timestamp": "2026-09-21T17:35:10+09:00",
          "tree_id": "1b1e74f649889f5377f6a8c262d51c4018b34ab6",
          "url": "https://github.com/yamadashy/repomix/commit/71b72296db7bdd615a13120573929138fa67b4c5"
        },
        "date": 1789979792203,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "Repomix Pack (macOS)",
            "value": 919,
            "range": "±247",
            "unit": "ms",
            "extra": "Median of 30 runs\nQ1: 817ms, Q3: 1064ms\nAll times: 705, 716, 764, 778, 780, 783, 784, 817, 822, 824, 836, 848, 857, 902, 908, 919, 930, 951, 968, 988, 1000, 1004, 1064, 1065, 1078, 1095, 1122, 1139, 1277, 1326ms"
          },
          {
            "name": "Repomix Pack (Linux)",
            "value": 953,
            "range": "±25",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 944ms, Q3: 969ms\nAll times: 935, 937, 938, 942, 943, 944, 948, 949, 951, 951, 953, 959, 960, 962, 968, 969, 970, 971, 979, 981ms"
          },
          {
            "name": "Repomix Pack (Windows)",
            "value": 1054,
            "range": "±119",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 1002ms, Q3: 1121ms\nAll times: 963, 973, 989, 992, 997, 1002, 1022, 1023, 1052, 1053, 1054, 1056, 1065, 1074, 1109, 1121, 1137, 1160, 1213, 1484ms"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "koukun0120@gmail.com",
            "name": "Kazuki Yamada",
            "username": "yamadashy"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "5edcc6dec613764a4d6e8ae4854904c055780901",
          "message": "Merge pull request #1886 from yamadashy/chore/triage-exclude-good-first-issue\n\nchore(ci): Stop issue triage from applying good first issue",
          "timestamp": "2026-09-21T18:04:39+09:00",
          "tree_id": "fb4986448d7e1c602d9fde736c99da432046b26f",
          "url": "https://github.com/yamadashy/repomix/commit/5edcc6dec613764a4d6e8ae4854904c055780901"
        },
        "date": 1789981577564,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "Repomix Pack (macOS)",
            "value": 823,
            "range": "±87",
            "unit": "ms",
            "extra": "Median of 30 runs\nQ1: 786ms, Q3: 873ms\nAll times: 706, 764, 768, 769, 770, 775, 782, 786, 788, 800, 814, 814, 817, 821, 821, 823, 834, 846, 852, 856, 862, 873, 873, 890, 900, 909, 923, 927, 974, 999ms"
          },
          {
            "name": "Repomix Pack (Linux)",
            "value": 968,
            "range": "±28",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 965ms, Q3: 993ms\nAll times: 938, 950, 951, 953, 956, 965, 966, 966, 967, 968, 968, 974, 975, 977, 983, 993, 995, 1000, 1001, 1015ms"
          },
          {
            "name": "Repomix Pack (Windows)",
            "value": 1343,
            "range": "±22",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 1336ms, Q3: 1358ms\nAll times: 1299, 1320, 1325, 1326, 1327, 1336, 1340, 1341, 1342, 1343, 1343, 1345, 1345, 1351, 1354, 1358, 1358, 1361, 1369, 1381ms"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "koukun0120@gmail.com",
            "name": "Kazuki Yamada",
            "username": "yamadashy"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "c4d690d74f04899d5595783f0c33e064c2433389",
          "message": "Merge pull request #1887 from yamadashy/ci/jev-issue-labeler-dry-run\n\nci(workflows): Label issues with Jev and retire the Claude triage workflow",
          "timestamp": "2026-09-21T20:53:25+09:00",
          "tree_id": "5e5eb8c3da722eab236d2223cc0a7b6a7cbe0667",
          "url": "https://github.com/yamadashy/repomix/commit/c4d690d74f04899d5595783f0c33e064c2433389"
        },
        "date": 1789991692764,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "Repomix Pack (macOS)",
            "value": 539,
            "range": "±26",
            "unit": "ms",
            "extra": "Median of 30 runs\nQ1: 531ms, Q3: 557ms\nAll times: 515, 517, 520, 524, 525, 526, 530, 531, 532, 532, 535, 536, 537, 538, 539, 539, 542, 544, 548, 550, 550, 556, 557, 558, 562, 562, 564, 571, 616, 737ms"
          },
          {
            "name": "Repomix Pack (Linux)",
            "value": 888,
            "range": "±26",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 877ms, Q3: 903ms\nAll times: 861, 872, 872, 876, 876, 877, 877, 879, 881, 885, 888, 896, 897, 899, 901, 903, 904, 914, 1045, 1132ms"
          },
          {
            "name": "Repomix Pack (Windows)",
            "value": 948,
            "range": "±20",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 941ms, Q3: 961ms\nAll times: 929, 937, 938, 939, 940, 941, 943, 944, 947, 948, 948, 949, 952, 954, 957, 961, 968, 970, 975, 976ms"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "koukun0120@gmail.com",
            "name": "Kazuki Yamada",
            "username": "yamadashy"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "4299b5838ef4013cf63b54c93208a6bbfb0f5383",
          "message": "Merge pull request #1889 from yamadashy/ci/jev-issue-labeler-v0.1.1\n\nci(workflows): Bump the Jev issue labeler to v0.1.1",
          "timestamp": "2026-09-21T21:02:41+09:00",
          "tree_id": "48f43fcea6edeaec20762867aec76291cbb71dba",
          "url": "https://github.com/yamadashy/repomix/commit/4299b5838ef4013cf63b54c93208a6bbfb0f5383"
        },
        "date": 1789992289113,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "Repomix Pack (macOS)",
            "value": 1094,
            "range": "±187",
            "unit": "ms",
            "extra": "Median of 30 runs\nQ1: 975ms, Q3: 1162ms\nAll times: 787, 831, 933, 948, 949, 964, 970, 975, 1008, 1009, 1015, 1046, 1058, 1061, 1074, 1094, 1112, 1127, 1131, 1131, 1147, 1158, 1162, 1162, 1190, 1223, 1267, 1308, 1318, 1364ms"
          },
          {
            "name": "Repomix Pack (Linux)",
            "value": 722,
            "range": "±19",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 717ms, Q3: 736ms\nAll times: 706, 708, 708, 710, 714, 717, 717, 717, 720, 722, 722, 727, 728, 729, 733, 736, 739, 740, 754, 799ms"
          },
          {
            "name": "Repomix Pack (Windows)",
            "value": 1348,
            "range": "±15",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 1343ms, Q3: 1358ms\nAll times: 1312, 1323, 1327, 1339, 1339, 1343, 1344, 1345, 1346, 1347, 1348, 1353, 1353, 1354, 1358, 1358, 1360, 1361, 1362, 1460ms"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "koukun0120@gmail.com",
            "name": "Kazuki Yamada",
            "username": "yamadashy"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "4b683ca3afe045b9cd4d9e79c51a784f68e01151",
          "message": "Merge pull request #1896 from yamadashy/chore/jev-labeler-v0.3.1\n\nci(labeler): update jev-labeler-action to v0.3.1",
          "timestamp": "2026-09-23T19:07:56+09:00",
          "tree_id": "8be4c2f14a4e843df806e8a7e8d05c8b8dde9ab3",
          "url": "https://github.com/yamadashy/repomix/commit/4b683ca3afe045b9cd4d9e79c51a784f68e01151"
        },
        "date": 1790158190255,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "Repomix Pack (macOS)",
            "value": 835,
            "range": "±189",
            "unit": "ms",
            "extra": "Median of 30 runs\nQ1: 744ms, Q3: 933ms\nAll times: 582, 642, 645, 690, 702, 705, 726, 744, 755, 769, 778, 782, 784, 821, 831, 835, 871, 883, 886, 909, 911, 912, 933, 939, 945, 955, 962, 977, 1003, 1020ms"
          },
          {
            "name": "Repomix Pack (Linux)",
            "value": 934,
            "range": "±45",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 914ms, Q3: 959ms\nAll times: 895, 909, 910, 910, 914, 914, 915, 929, 930, 934, 934, 935, 942, 947, 952, 959, 970, 1023, 1066, 1190ms"
          },
          {
            "name": "Repomix Pack (Windows)",
            "value": 1345,
            "range": "±23",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 1339ms, Q3: 1362ms\nAll times: 1329, 1329, 1331, 1333, 1334, 1339, 1340, 1342, 1343, 1345, 1345, 1345, 1347, 1353, 1357, 1362, 1369, 1389, 1400, 1405ms"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "koukun0120@gmail.com",
            "name": "Kazuki Yamada",
            "username": "yamadashy"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "3fe3447785acc51a44cc07dc25d52f7c65e71192",
          "message": "Merge pull request #1897 from yamadashy/ci/jev-pr-labeler\n\nci(labeler): label new pull requests with Jev",
          "timestamp": "2026-09-23T19:13:33+09:00",
          "tree_id": "075f95ac1969101acc0cec9fcb1994dfbbb0d9fa",
          "url": "https://github.com/yamadashy/repomix/commit/3fe3447785acc51a44cc07dc25d52f7c65e71192"
        },
        "date": 1790158507956,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "Repomix Pack (macOS)",
            "value": 790,
            "range": "±118",
            "unit": "ms",
            "extra": "Median of 30 runs\nQ1: 762ms, Q3: 880ms\nAll times: 717, 725, 729, 730, 733, 739, 741, 762, 764, 764, 766, 769, 773, 774, 782, 790, 794, 811, 815, 840, 861, 876, 880, 885, 910, 974, 992, 996, 1012, 1027ms"
          },
          {
            "name": "Repomix Pack (Linux)",
            "value": 709,
            "range": "±45",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 695ms, Q3: 740ms\nAll times: 689, 690, 691, 693, 695, 695, 695, 697, 697, 706, 709, 709, 710, 711, 718, 740, 781, 781, 793, 794ms"
          },
          {
            "name": "Repomix Pack (Windows)",
            "value": 935,
            "range": "±16",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 929ms, Q3: 945ms\nAll times: 894, 910, 920, 924, 925, 929, 929, 931, 932, 934, 935, 936, 936, 937, 940, 945, 949, 955, 961, 985ms"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "koukun0120@gmail.com",
            "name": "Kazuki Yamada",
            "username": "yamadashy"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "3340f5814c3028b4d2027909c627591c683fba79",
          "message": "Merge pull request #1898 from yamadashy/renovate/scripts-non-major-dependencies\n\nchore(deps): update dependency @types/node to ^24.13.6",
          "timestamp": "2026-09-26T11:32:36+09:00",
          "tree_id": "baf1710f78ec53390927413e2cd7d62f31b06f5e",
          "url": "https://github.com/yamadashy/repomix/commit/3340f5814c3028b4d2027909c627591c683fba79"
        },
        "date": 1790390089939,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "Repomix Pack (macOS)",
            "value": 793,
            "range": "±115",
            "unit": "ms",
            "extra": "Median of 30 runs\nQ1: 722ms, Q3: 837ms\nAll times: 655, 677, 693, 708, 709, 709, 710, 722, 739, 740, 741, 741, 760, 772, 778, 793, 793, 800, 804, 817, 818, 821, 837, 840, 842, 872, 898, 911, 937, 944ms"
          },
          {
            "name": "Repomix Pack (Linux)",
            "value": 738,
            "range": "±22",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 725ms, Q3: 747ms\nAll times: 719, 719, 720, 721, 724, 725, 727, 728, 731, 735, 738, 739, 741, 745, 746, 747, 748, 749, 749, 751ms"
          },
          {
            "name": "Repomix Pack (Windows)",
            "value": 1285,
            "range": "±29",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 1268ms, Q3: 1297ms\nAll times: 1254, 1261, 1263, 1265, 1266, 1268, 1275, 1276, 1283, 1283, 1285, 1286, 1289, 1292, 1296, 1297, 1300, 1323, 1325, 1345ms"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "koukun0120@gmail.com",
            "name": "Kazuki Yamada",
            "username": "yamadashy"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "bd13c250b360db530c97e4d8600d1cc3bce4e41c",
          "message": "Merge pull request #1900 from yamadashy/renovate/root-non-major-dependencies\n\nfix(deps): update root non-major dependencies",
          "timestamp": "2026-09-26T11:34:07+09:00",
          "tree_id": "793eddb6f379d6d2596601cfde951dcea5024326",
          "url": "https://github.com/yamadashy/repomix/commit/bd13c250b360db530c97e4d8600d1cc3bce4e41c"
        },
        "date": 1790390254605,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "Repomix Pack (macOS)",
            "value": 819,
            "range": "±92",
            "unit": "ms",
            "extra": "Median of 30 runs\nQ1: 752ms, Q3: 844ms\nAll times: 672, 697, 702, 706, 707, 709, 731, 752, 763, 780, 785, 797, 809, 809, 819, 819, 825, 826, 826, 834, 837, 837, 844, 845, 877, 878, 879, 883, 898, 934ms"
          },
          {
            "name": "Repomix Pack (Linux)",
            "value": 939,
            "range": "±17",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 929ms, Q3: 946ms\nAll times: 916, 921, 924, 926, 927, 929, 930, 934, 937, 938, 939, 941, 941, 944, 945, 946, 950, 955, 962, 968ms"
          },
          {
            "name": "Repomix Pack (Windows)",
            "value": 1358,
            "range": "±16",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 1349ms, Q3: 1365ms\nAll times: 1327, 1327, 1337, 1342, 1343, 1349, 1350, 1350, 1352, 1356, 1358, 1358, 1361, 1363, 1365, 1365, 1371, 1373, 1373, 1381ms"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "koukun0120@gmail.com",
            "name": "Kazuki Yamada",
            "username": "yamadashy"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "75f9f860548c10f955e4730f7961947780104443",
          "message": "Merge pull request #1902 from yamadashy/renovate/browser-non-major-dependencies\n\nchore(deps): update browser non-major dependencies",
          "timestamp": "2026-09-26T11:36:11+09:00",
          "tree_id": "e4fb26a94371f8658a3118579a27928d27667567",
          "url": "https://github.com/yamadashy/repomix/commit/75f9f860548c10f955e4730f7961947780104443"
        },
        "date": 1790390363265,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "Repomix Pack (macOS)",
            "value": 871,
            "range": "±195",
            "unit": "ms",
            "extra": "Median of 30 runs\nQ1: 803ms, Q3: 998ms\nAll times: 660, 700, 764, 782, 786, 800, 803, 803, 820, 825, 826, 828, 829, 860, 867, 871, 882, 893, 910, 939, 958, 974, 998, 998, 999, 1014, 1018, 1018, 1090, 1136ms"
          },
          {
            "name": "Repomix Pack (Linux)",
            "value": 888,
            "range": "±21",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 878ms, Q3: 899ms\nAll times: 863, 867, 870, 871, 877, 878, 879, 882, 884, 885, 888, 889, 891, 893, 897, 899, 902, 997, 1015, 1036ms"
          },
          {
            "name": "Repomix Pack (Windows)",
            "value": 1141,
            "range": "±32",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 1130ms, Q3: 1162ms\nAll times: 1115, 1118, 1122, 1124, 1129, 1130, 1134, 1137, 1139, 1140, 1141, 1144, 1148, 1157, 1162, 1162, 1166, 1297, 1310, 1326ms"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "koukun0120@gmail.com",
            "name": "Kazuki Yamada",
            "username": "yamadashy"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "b2e27d7211a330633e1785c29ca0da91c4823e54",
          "message": "Merge pull request #1903 from yamadashy/renovate/github-actions-non-major-dependencies\n\nchore(deps): update anthropics/claude-code-action action to v1.0.231",
          "timestamp": "2026-09-28T18:34:56+09:00",
          "tree_id": "7c9de436cfc8b6a4a760ec33346a249414fe3850",
          "url": "https://github.com/yamadashy/repomix/commit/b2e27d7211a330633e1785c29ca0da91c4823e54"
        },
        "date": 1790588254581,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "Repomix Pack (macOS)",
            "value": 589,
            "range": "±55",
            "unit": "ms",
            "extra": "Median of 30 runs\nQ1: 577ms, Q3: 632ms\nAll times: 559, 565, 569, 570, 571, 574, 575, 577, 578, 579, 581, 582, 584, 586, 586, 589, 590, 597, 598, 599, 606, 627, 632, 643, 666, 670, 672, 689, 710, 788ms"
          },
          {
            "name": "Repomix Pack (Linux)",
            "value": 703,
            "range": "±12",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 698ms, Q3: 710ms\nAll times: 689, 694, 695, 697, 698, 698, 699, 700, 701, 703, 703, 703, 704, 706, 706, 710, 710, 713, 792, 793ms"
          },
          {
            "name": "Repomix Pack (Windows)",
            "value": 1055,
            "range": "±21",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 1049ms, Q3: 1070ms\nAll times: 1033, 1034, 1035, 1043, 1047, 1049, 1049, 1050, 1052, 1055, 1055, 1058, 1058, 1062, 1066, 1070, 1072, 1073, 1085, 1094ms"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "koukun0120@gmail.com",
            "name": "Kazuki Yamada",
            "username": "yamadashy"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "8393cd29730f2da0a42e6c4a54d72f797264b44b",
          "message": "Merge pull request #1906 from yamadashy/renovate/root-non-major-dependencies\n\nchore(deps): update dependency tsx to ^4.23.15",
          "timestamp": "2026-09-28T18:36:06+09:00",
          "tree_id": "85f5f20d67e8904d79a388604379eeaf3df5830a",
          "url": "https://github.com/yamadashy/repomix/commit/8393cd29730f2da0a42e6c4a54d72f797264b44b"
        },
        "date": 1790588345037,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "Repomix Pack (macOS)",
            "value": 661,
            "range": "±69",
            "unit": "ms",
            "extra": "Median of 30 runs\nQ1: 620ms, Q3: 689ms\nAll times: 572, 588, 590, 598, 603, 611, 620, 620, 626, 628, 636, 644, 648, 654, 655, 661, 662, 662, 663, 682, 683, 686, 689, 693, 697, 709, 715, 722, 749, 870ms"
          },
          {
            "name": "Repomix Pack (Linux)",
            "value": 781,
            "range": "±126",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 712ms, Q3: 838ms\nAll times: 701, 702, 703, 707, 711, 712, 716, 729, 743, 776, 781, 799, 803, 812, 834, 838, 854, 870, 886, 894ms"
          },
          {
            "name": "Repomix Pack (Windows)",
            "value": 934,
            "range": "±19",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 926ms, Q3: 945ms\nAll times: 911, 912, 924, 924, 925, 926, 927, 928, 932, 934, 934, 934, 938, 940, 945, 945, 946, 959, 961, 981ms"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "koukun0120@gmail.com",
            "name": "Kazuki Yamada",
            "username": "yamadashy"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "946ca80be2863ee229146d323dae9db30790a56e",
          "message": "Merge pull request #1913 from yamadashy/renovate/github-actions-non-major-dependencies\n\nchore(deps): update github-actions non-major dependencies",
          "timestamp": "2026-10-03T15:03:49+09:00",
          "tree_id": "89ac8dfa2ffff5a8ca98ca93d719d463a3dec457",
          "url": "https://github.com/yamadashy/repomix/commit/946ca80be2863ee229146d323dae9db30790a56e"
        },
        "date": 1791007633039,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "Repomix Pack (macOS)",
            "value": 615,
            "range": "±123",
            "unit": "ms",
            "extra": "Median of 30 runs\nQ1: 567ms, Q3: 690ms\nAll times: 552, 561, 562, 562, 564, 564, 564, 567, 572, 575, 578, 581, 585, 592, 608, 615, 616, 635, 637, 640, 659, 684, 690, 698, 722, 745, 755, 781, 788, 836ms"
          },
          {
            "name": "Repomix Pack (Linux)",
            "value": 961,
            "range": "±15",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 953ms, Q3: 968ms\nAll times: 935, 941, 948, 949, 950, 953, 954, 954, 956, 956, 961, 963, 963, 964, 966, 968, 971, 973, 987, 992ms"
          },
          {
            "name": "Repomix Pack (Windows)",
            "value": 1228,
            "range": "±19",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 1220ms, Q3: 1239ms\nAll times: 1210, 1214, 1214, 1214, 1220, 1220, 1222, 1225, 1227, 1228, 1228, 1232, 1234, 1236, 1237, 1239, 1242, 1252, 1255, 1312ms"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "koukun0120@gmail.com",
            "name": "Kazuki Yamada",
            "username": "yamadashy"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "8d6429121e98ed178e4d3a975c2bdbbecc958c4a",
          "message": "Merge pull request #1908 from yamadashy/dependabot/npm_and_yarn/npm_and_yarn-856e5501c7\n\nchore(deps): bump the npm_and_yarn group across 2 directories with 1 update",
          "timestamp": "2026-10-03T15:05:16+09:00",
          "tree_id": "c47f5f081a9134bdd88672226e914425361d54f9",
          "url": "https://github.com/yamadashy/repomix/commit/8d6429121e98ed178e4d3a975c2bdbbecc958c4a"
        },
        "date": 1791007753789,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "Repomix Pack (macOS)",
            "value": 622,
            "range": "±86",
            "unit": "ms",
            "extra": "Median of 30 runs\nQ1: 565ms, Q3: 651ms\nAll times: 544, 547, 551, 553, 561, 562, 563, 565, 572, 574, 575, 576, 577, 578, 594, 622, 624, 629, 629, 638, 642, 647, 651, 664, 669, 671, 677, 681, 752, 777ms"
          },
          {
            "name": "Repomix Pack (Linux)",
            "value": 738,
            "range": "±20",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 730ms, Q3: 750ms\nAll times: 710, 727, 727, 729, 729, 730, 730, 732, 733, 735, 738, 741, 743, 744, 749, 750, 769, 771, 780, 826ms"
          },
          {
            "name": "Repomix Pack (Windows)",
            "value": 979,
            "range": "±20",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 967ms, Q3: 987ms\nAll times: 944, 955, 960, 966, 967, 967, 967, 976, 977, 978, 979, 980, 984, 985, 986, 987, 989, 992, 994, 1001ms"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "koukun0120@gmail.com",
            "name": "Kazuki Yamada",
            "username": "yamadashy"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "9eada0986242c9ac8584cddd90d0e8496364af8b",
          "message": "Merge pull request #1923 from yamadashy/renovate/github-actions-non-major-dependencies\n\nchore(deps): update anthropics/claude-code-action action to v1.0.241",
          "timestamp": "2026-10-11T15:18:21+09:00",
          "tree_id": "8e4982f1b289fdbe872702131a9a2805f4242d00",
          "url": "https://github.com/yamadashy/repomix/commit/9eada0986242c9ac8584cddd90d0e8496364af8b"
        },
        "date": 1791699628283,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "Repomix Pack (macOS)",
            "value": 651,
            "range": "±102",
            "unit": "ms",
            "extra": "Median of 30 runs\nQ1: 614ms, Q3: 716ms\nAll times: 600, 600, 602, 604, 605, 609, 612, 614, 614, 615, 615, 617, 619, 621, 647, 651, 661, 671, 681, 681, 687, 703, 716, 735, 736, 742, 761, 776, 778, 781ms"
          },
          {
            "name": "Repomix Pack (Linux)",
            "value": 709,
            "range": "±100",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 698ms, Q3: 798ms\nAll times: 684, 685, 686, 690, 690, 698, 700, 701, 703, 703, 709, 715, 756, 784, 790, 798, 809, 815, 829, 874ms"
          },
          {
            "name": "Repomix Pack (Windows)",
            "value": 1329,
            "range": "±23",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 1319ms, Q3: 1342ms\nAll times: 1299, 1308, 1308, 1313, 1317, 1319, 1324, 1324, 1325, 1326, 1329, 1329, 1331, 1337, 1342, 1342, 1344, 1349, 1351, 1358ms"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "koukun0120@gmail.com",
            "name": "Kazuki Yamada",
            "username": "yamadashy"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "eb3155b38c01080918ee6f7d1ed7f19417ac4d95",
          "message": "Merge pull request #1926 from yamadashy/renovate/root-non-major-dependencies\n\nfix(deps): update root non-major dependencies",
          "timestamp": "2026-10-11T15:18:56+09:00",
          "tree_id": "4a5506406c02680a107c17d034c4034a11df09cb",
          "url": "https://github.com/yamadashy/repomix/commit/eb3155b38c01080918ee6f7d1ed7f19417ac4d95"
        },
        "date": 1791699801174,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "Repomix Pack (macOS)",
            "value": 597,
            "range": "±134",
            "unit": "ms",
            "extra": "Median of 30 runs\nQ1: 574ms, Q3: 708ms\nAll times: 551, 555, 555, 556, 558, 559, 563, 574, 575, 579, 583, 585, 586, 590, 591, 597, 597, 600, 603, 616, 640, 654, 708, 742, 756, 762, 824, 826, 826, 1072ms"
          },
          {
            "name": "Repomix Pack (Linux)",
            "value": 888,
            "range": "±19",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 882ms, Q3: 901ms\nAll times: 876, 877, 878, 878, 881, 882, 883, 884, 886, 887, 888, 889, 890, 893, 895, 901, 909, 1005, 1007, 1047ms"
          },
          {
            "name": "Repomix Pack (Windows)",
            "value": 1388,
            "range": "±80",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 1335ms, Q3: 1415ms\nAll times: 1295, 1297, 1315, 1322, 1325, 1335, 1342, 1369, 1369, 1375, 1388, 1390, 1401, 1406, 1406, 1415, 1416, 1417, 1422, 1434ms"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "koukun0120@gmail.com",
            "name": "Kazuki Yamada",
            "username": "yamadashy"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "8f1d206d0203c5913ecb077c2dbf494ffa9b4e47",
          "message": "Merge pull request #1931 from yamadashy/renovate/browser-non-major-dependencies\n\nchore(deps): update dependency jsdom to ^30.1.2",
          "timestamp": "2026-10-12T00:35:27+09:00",
          "tree_id": "38e383e306a4c9044c5b2cb30b4b432e77ac9768",
          "url": "https://github.com/yamadashy/repomix/commit/8f1d206d0203c5913ecb077c2dbf494ffa9b4e47"
        },
        "date": 1791733035865,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "Repomix Pack (macOS)",
            "value": 1033,
            "range": "±89",
            "unit": "ms",
            "extra": "Median of 30 runs\nQ1: 996ms, Q3: 1085ms\nAll times: 900, 920, 929, 950, 968, 970, 991, 996, 997, 998, 1005, 1005, 1012, 1020, 1024, 1033, 1036, 1041, 1045, 1051, 1051, 1067, 1085, 1106, 1118, 1132, 1149, 1169, 1176, 1210ms"
          },
          {
            "name": "Repomix Pack (Linux)",
            "value": 955,
            "range": "±24",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 941ms, Q3: 965ms\nAll times: 918, 926, 932, 935, 940, 941, 942, 943, 944, 949, 955, 956, 960, 961, 964, 965, 970, 977, 1053, 1066ms"
          },
          {
            "name": "Repomix Pack (Windows)",
            "value": 1362,
            "range": "±22",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 1351ms, Q3: 1373ms\nAll times: 1328, 1332, 1342, 1349, 1351, 1351, 1356, 1356, 1357, 1361, 1362, 1370, 1371, 1372, 1372, 1373, 1376, 1395, 1399, 1413ms"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "koukun0120@gmail.com",
            "name": "Kazuki Yamada",
            "username": "yamadashy"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "9bef022add16bd59678226b484d8aa9e007d4e29",
          "message": "Merge pull request #1929 from yamadashy/dependabot/npm_and_yarn/npm_and_yarn-a1e7e7c671\n\nchore(deps): bump the npm_and_yarn group across 3 directories with 3 updates",
          "timestamp": "2026-10-12T00:35:38+09:00",
          "tree_id": "64cdbb4415daf1f02b860a88855f7f27dcd11cc1",
          "url": "https://github.com/yamadashy/repomix/commit/9bef022add16bd59678226b484d8aa9e007d4e29"
        },
        "date": 1791733115610,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "Repomix Pack (macOS)",
            "value": 632,
            "range": "±25",
            "unit": "ms",
            "extra": "Median of 30 runs\nQ1: 618ms, Q3: 643ms\nAll times: 604, 605, 609, 609, 615, 617, 618, 618, 623, 626, 627, 629, 630, 630, 631, 632, 633, 634, 637, 638, 638, 641, 643, 645, 652, 676, 693, 716, 783, 815ms"
          },
          {
            "name": "Repomix Pack (Linux)",
            "value": 969,
            "range": "±13",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 960ms, Q3: 973ms\nAll times: 946, 948, 951, 958, 959, 960, 963, 965, 967, 968, 969, 970, 970, 970, 972, 973, 974, 979, 994, 1013ms"
          },
          {
            "name": "Repomix Pack (Windows)",
            "value": 969,
            "range": "±14",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 963ms, Q3: 977ms\nAll times: 955, 956, 957, 959, 960, 963, 963, 963, 964, 964, 969, 971, 971, 972, 974, 977, 978, 979, 989, 1147ms"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "koukun0120@gmail.com",
            "name": "Kazuki Yamada",
            "username": "yamadashy"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "4d0103922570c7be3bfac4ca4bca9cd9e360a31c",
          "message": "Merge pull request #1919 from yamadashy/renovate/major-root-major-dependencies\n\nfix(deps): update dependency jschardet to v4",
          "timestamp": "2026-10-12T00:52:32+09:00",
          "tree_id": "23430cbdf45a6eb521cc41e1bbab03bc99e479e7",
          "url": "https://github.com/yamadashy/repomix/commit/4d0103922570c7be3bfac4ca4bca9cd9e360a31c"
        },
        "date": 1791734046672,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "Repomix Pack (macOS)",
            "value": 883,
            "range": "±389",
            "unit": "ms",
            "extra": "Median of 30 runs\nQ1: 658ms, Q3: 1047ms\nAll times: 580, 599, 620, 622, 626, 632, 649, 658, 679, 751, 809, 819, 831, 865, 878, 883, 904, 932, 1009, 1013, 1021, 1037, 1047, 1049, 1059, 1072, 1122, 1131, 1257, 1388ms"
          },
          {
            "name": "Repomix Pack (Linux)",
            "value": 948,
            "range": "±7",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 944ms, Q3: 951ms\nAll times: 919, 922, 925, 932, 932, 944, 944, 944, 945, 947, 948, 949, 949, 950, 950, 951, 957, 958, 965, 982ms"
          },
          {
            "name": "Repomix Pack (Windows)",
            "value": 1095,
            "range": "±10",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 1090ms, Q3: 1100ms\nAll times: 1077, 1081, 1084, 1084, 1087, 1090, 1091, 1092, 1093, 1093, 1095, 1098, 1098, 1098, 1099, 1100, 1103, 1103, 1106, 1136ms"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "koukun0120@gmail.com",
            "name": "Kazuki Yamada",
            "username": "yamadashy"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "55c6de6aebde4c38877fbcaf005c4cc396bf6e2d",
          "message": "Merge pull request #1932 from yamadashy/dependabot/npm_and_yarn/npm_and_yarn-ba560aac11\n\nchore(deps): bump the npm_and_yarn group across 4 directories with 7 updates",
          "timestamp": "2026-10-12T00:58:43+09:00",
          "tree_id": "cfa88d42f545924baf61e93deb23f8d57e1469bb",
          "url": "https://github.com/yamadashy/repomix/commit/55c6de6aebde4c38877fbcaf005c4cc396bf6e2d"
        },
        "date": 1791734417186,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "Repomix Pack (macOS)",
            "value": 733,
            "range": "±136",
            "unit": "ms",
            "extra": "Median of 30 runs\nQ1: 645ms, Q3: 781ms\nAll times: 592, 599, 602, 618, 624, 631, 642, 645, 667, 686, 688, 694, 699, 702, 702, 733, 745, 748, 759, 767, 775, 776, 781, 788, 793, 796, 807, 830, 845, 877ms"
          },
          {
            "name": "Repomix Pack (Linux)",
            "value": 898,
            "range": "±71",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 869ms, Q3: 940ms\nAll times: 851, 858, 859, 864, 867, 869, 876, 878, 880, 881, 898, 901, 903, 905, 907, 940, 993, 994, 1009, 1104ms"
          },
          {
            "name": "Repomix Pack (Windows)",
            "value": 700,
            "range": "±22",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 695ms, Q3: 717ms\nAll times: 686, 688, 689, 691, 691, 695, 695, 696, 696, 697, 700, 700, 707, 708, 712, 717, 721, 721, 724, 865ms"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "koukun0120@gmail.com",
            "name": "Kazuki Yamada",
            "username": "yamadashy"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "b622cc90a6d37e6cae710df55f29588e2809dd81",
          "message": "Merge pull request #1934 from yamadashy/renovate/browser-non-major-dependencies\n\nchore(deps): update browser non-major dependencies",
          "timestamp": "2026-10-18T21:26:01+09:00",
          "tree_id": "7b6d3a31814c0b63655396c2842c8f7b03cd156a",
          "url": "https://github.com/yamadashy/repomix/commit/b622cc90a6d37e6cae710df55f29588e2809dd81"
        },
        "date": 1792326495858,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "Repomix Pack (macOS)",
            "value": 657,
            "range": "±51",
            "unit": "ms",
            "extra": "Median of 30 runs\nQ1: 634ms, Q3: 685ms\nAll times: 583, 585, 595, 598, 621, 625, 629, 634, 637, 639, 641, 641, 643, 647, 648, 657, 657, 659, 660, 667, 671, 673, 685, 699, 702, 727, 754, 806, 856, 861ms"
          },
          {
            "name": "Repomix Pack (Linux)",
            "value": 945,
            "range": "±38",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 937ms, Q3: 975ms\nAll times: 925, 929, 930, 931, 933, 937, 940, 940, 940, 944, 945, 957, 962, 970, 972, 975, 1020, 1040, 1061, 1066ms"
          },
          {
            "name": "Repomix Pack (Windows)",
            "value": 1351,
            "range": "±25",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 1345ms, Q3: 1370ms\nAll times: 1332, 1337, 1342, 1344, 1344, 1345, 1345, 1347, 1347, 1349, 1351, 1353, 1357, 1361, 1368, 1370, 1370, 1372, 1395, 1422ms"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "koukun0120@gmail.com",
            "name": "Kazuki Yamada",
            "username": "yamadashy"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "3bd77a3a9abc823bf17123f26c313e10694b4a1c",
          "message": "Merge pull request #1937 from yamadashy/renovate/root-non-major-dependencies\n\nfix(deps): update root non-major dependencies",
          "timestamp": "2026-10-18T21:26:38+09:00",
          "tree_id": "246d6c68c45f33847cdbb21cfaa439b344864c78",
          "url": "https://github.com/yamadashy/repomix/commit/3bd77a3a9abc823bf17123f26c313e10694b4a1c"
        },
        "date": 1792326595392,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "Repomix Pack (macOS)",
            "value": 703,
            "range": "±87",
            "unit": "ms",
            "extra": "Median of 30 runs\nQ1: 661ms, Q3: 748ms\nAll times: 622, 637, 650, 650, 652, 656, 659, 661, 664, 668, 679, 683, 684, 687, 694, 703, 706, 712, 714, 717, 725, 729, 748, 750, 751, 812, 842, 889, 967, 992ms"
          },
          {
            "name": "Repomix Pack (Linux)",
            "value": 982,
            "range": "±24",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 977ms, Q3: 1001ms\nAll times: 962, 962, 963, 964, 967, 977, 977, 980, 980, 981, 982, 983, 989, 993, 996, 1001, 1004, 1007, 1013, 1029ms"
          },
          {
            "name": "Repomix Pack (Windows)",
            "value": 1304,
            "range": "±14",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 1298ms, Q3: 1312ms\nAll times: 1265, 1274, 1277, 1284, 1291, 1298, 1300, 1300, 1303, 1303, 1304, 1307, 1308, 1308, 1309, 1312, 1317, 1323, 1344, 1355ms"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "koukun0120@gmail.com",
            "name": "Kazuki Yamada",
            "username": "yamadashy"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "e0c8d34299ab6edebcd88ccafafd0cdcaecab214",
          "message": "Merge pull request #1942 from yamadashy/dependabot/npm_and_yarn/npm_and_yarn-f8a18e97fb\n\nchore(deps): bump the npm_and_yarn group across 2 directories with 2 updates",
          "timestamp": "2026-10-24T14:13:02+09:00",
          "tree_id": "af10380f7a473615dd8ce653ee20553f5e5c8d9e",
          "url": "https://github.com/yamadashy/repomix/commit/e0c8d34299ab6edebcd88ccafafd0cdcaecab214"
        },
        "date": 1792818926230,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "Repomix Pack (macOS)",
            "value": 997,
            "range": "±132",
            "unit": "ms",
            "extra": "Median of 30 runs\nQ1: 945ms, Q3: 1077ms\nAll times: 847, 849, 877, 913, 921, 923, 925, 945, 946, 947, 959, 962, 965, 982, 994, 997, 998, 1006, 1014, 1048, 1064, 1067, 1077, 1126, 1130, 1146, 1166, 1174, 1228, 1280ms"
          },
          {
            "name": "Repomix Pack (Linux)",
            "value": 864,
            "range": "±22",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 853ms, Q3: 875ms\nAll times: 846, 848, 848, 851, 852, 853, 856, 861, 862, 864, 864, 865, 867, 869, 870, 875, 876, 887, 891, 897ms"
          },
          {
            "name": "Repomix Pack (Windows)",
            "value": 1254,
            "range": "±24",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 1239ms, Q3: 1263ms\nAll times: 1225, 1231, 1235, 1235, 1238, 1239, 1243, 1243, 1246, 1251, 1254, 1255, 1256, 1259, 1262, 1263, 1264, 1273, 1273, 1274ms"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "koukun0120@gmail.com",
            "name": "Kazuki Yamada",
            "username": "yamadashy"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "64c9671337d865177486360caefb80cfd77a164e",
          "message": "Merge pull request #1945 from yamadashy/renovate/root-non-major-dependencies\n\nfix(deps): update root non-major dependencies",
          "timestamp": "2026-10-24T14:13:27+09:00",
          "tree_id": "1dad1fc999fa961dd8f8a39cad936bf22e67db5e",
          "url": "https://github.com/yamadashy/repomix/commit/64c9671337d865177486360caefb80cfd77a164e"
        },
        "date": 1792819056069,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "Repomix Pack (macOS)",
            "value": 739,
            "range": "±162",
            "unit": "ms",
            "extra": "Median of 30 runs\nQ1: 681ms, Q3: 843ms\nAll times: 617, 643, 651, 653, 666, 667, 674, 681, 683, 691, 720, 720, 720, 720, 726, 739, 757, 763, 768, 772, 785, 824, 843, 873, 934, 939, 991, 1015, 1109, 1120ms"
          },
          {
            "name": "Repomix Pack (Linux)",
            "value": 942,
            "range": "±30",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 929ms, Q3: 959ms\nAll times: 923, 924, 924, 926, 926, 929, 930, 931, 936, 937, 942, 945, 950, 950, 951, 959, 963, 996, 1074, 1080ms"
          },
          {
            "name": "Repomix Pack (Windows)",
            "value": 1378,
            "range": "±43",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 1362ms, Q3: 1405ms\nAll times: 1346, 1353, 1356, 1356, 1362, 1362, 1374, 1375, 1377, 1378, 1378, 1381, 1384, 1397, 1401, 1405, 1419, 1421, 1431, 1440ms"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "koukun0120@gmail.com",
            "name": "Kazuki Yamada",
            "username": "yamadashy"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "653896d37ef8f03962fd2568950c61a33866f4fb",
          "message": "Merge pull request #1950 from yamadashy/chore/zizmor-ignore-claude-issue-comment\n\nci(security): Ignore issue_comment dangerous-trigger finding for claude.yml",
          "timestamp": "2026-10-25T14:01:22+09:00",
          "tree_id": "a85b30b60eec9717c35d0dd9a8114abaa2df5900",
          "url": "https://github.com/yamadashy/repomix/commit/653896d37ef8f03962fd2568950c61a33866f4fb"
        },
        "date": 1792904597846,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "Repomix Pack (macOS)",
            "value": 888,
            "range": "±188",
            "unit": "ms",
            "extra": "Median of 30 runs\nQ1: 800ms, Q3: 988ms\nAll times: 716, 752, 758, 760, 767, 768, 786, 800, 803, 831, 837, 857, 862, 863, 867, 888, 889, 911, 942, 951, 978, 985, 988, 993, 1003, 1003, 1003, 1024, 1230, 1287ms"
          },
          {
            "name": "Repomix Pack (Linux)",
            "value": 597,
            "range": "±31",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 592ms, Q3: 623ms\nAll times: 578, 584, 586, 590, 591, 592, 592, 593, 594, 597, 597, 599, 603, 609, 610, 623, 624, 633, 659, 698ms"
          },
          {
            "name": "Repomix Pack (Windows)",
            "value": 1280,
            "range": "±14",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 1274ms, Q3: 1288ms\nAll times: 1266, 1270, 1270, 1271, 1273, 1274, 1275, 1275, 1277, 1279, 1280, 1282, 1284, 1286, 1286, 1288, 1289, 1290, 1291, 1299ms"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "koukun0120@gmail.com",
            "name": "Kazuki Yamada",
            "username": "yamadashy"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "21cb519f1d24f4b6d5a07082acdf84f97fb3b0b1",
          "message": "Merge pull request #1944 from yamadashy/renovate/github-actions-non-major-dependencies\n\nchore(deps): update github-actions non-major dependencies",
          "timestamp": "2026-10-25T14:05:31+09:00",
          "tree_id": "ff84a5f6e1b45e8b940710be912b95e3e70522ae",
          "url": "https://github.com/yamadashy/repomix/commit/21cb519f1d24f4b6d5a07082acdf84f97fb3b0b1"
        },
        "date": 1792904837060,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "Repomix Pack (macOS)",
            "value": 830,
            "range": "±213",
            "unit": "ms",
            "extra": "Median of 30 runs\nQ1: 721ms, Q3: 934ms\nAll times: 644, 660, 671, 672, 686, 689, 697, 721, 759, 761, 779, 779, 790, 794, 797, 830, 833, 849, 851, 863, 891, 907, 934, 972, 982, 987, 1010, 1031, 1085, 1103ms"
          },
          {
            "name": "Repomix Pack (Linux)",
            "value": 703,
            "range": "±14",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 699ms, Q3: 713ms\nAll times: 687, 689, 692, 696, 697, 699, 700, 701, 701, 702, 703, 710, 710, 710, 712, 713, 724, 769, 795, 805ms"
          },
          {
            "name": "Repomix Pack (Windows)",
            "value": 1244,
            "range": "±30",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 1225ms, Q3: 1255ms\nAll times: 1202, 1204, 1216, 1220, 1224, 1225, 1225, 1228, 1232, 1234, 1244, 1246, 1246, 1250, 1253, 1255, 1259, 1275, 1294, 1321ms"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "koukun0120@gmail.com",
            "name": "Kazuki Yamada",
            "username": "yamadashy"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "89fc5c0f25e34d0dfda66bc578dfa2e1e02f74c6",
          "message": "Merge pull request #1948 from yamadashy/dependabot/npm_and_yarn/npm_and_yarn-c7c7163df9\n\nchore(deps): bump the npm_and_yarn group across 3 directories with 5 updates",
          "timestamp": "2026-10-25T14:10:23+09:00",
          "tree_id": "bda3d2e721f8c734795b58441b4db877f6674afb",
          "url": "https://github.com/yamadashy/repomix/commit/89fc5c0f25e34d0dfda66bc578dfa2e1e02f74c6"
        },
        "date": 1792905147525,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "Repomix Pack (macOS)",
            "value": 639,
            "range": "±86",
            "unit": "ms",
            "extra": "Median of 30 runs\nQ1: 602ms, Q3: 688ms\nAll times: 572, 578, 587, 598, 599, 600, 600, 602, 610, 616, 623, 625, 626, 630, 638, 639, 648, 648, 649, 659, 659, 664, 688, 694, 695, 701, 703, 707, 743, 756ms"
          },
          {
            "name": "Repomix Pack (Linux)",
            "value": 714,
            "range": "±70",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 695ms, Q3: 765ms\nAll times: 689, 691, 692, 694, 695, 695, 697, 698, 700, 701, 714, 718, 719, 719, 762, 765, 775, 782, 801, 825ms"
          },
          {
            "name": "Repomix Pack (Windows)",
            "value": 781,
            "range": "±20",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 767ms, Q3: 787ms\nAll times: 747, 760, 764, 765, 766, 767, 767, 768, 775, 781, 781, 781, 784, 785, 786, 787, 790, 801, 829, 843ms"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "koukun0120@gmail.com",
            "name": "Kazuki Yamada",
            "username": "yamadashy"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "e652bb9556ad8eeee4a10c82d219b928d8f4fbd3",
          "message": "Merge pull request #1949 from yamadashy/renovate/root-non-major-dependencies\n\nfix(deps): update dependency gpt-tokenizer to ^4.0.4",
          "timestamp": "2026-10-25T14:11:21+09:00",
          "tree_id": "adb51da0dc131da327bdbd59d8e6f2567cbbd04b",
          "url": "https://github.com/yamadashy/repomix/commit/e652bb9556ad8eeee4a10c82d219b928d8f4fbd3"
        },
        "date": 1792905244983,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "Repomix Pack (macOS)",
            "value": 618,
            "range": "±115",
            "unit": "ms",
            "extra": "Median of 30 runs\nQ1: 581ms, Q3: 696ms\nAll times: 552, 554, 568, 571, 576, 577, 577, 581, 581, 583, 584, 585, 599, 609, 611, 618, 639, 643, 646, 670, 673, 673, 696, 698, 741, 768, 814, 839, 902, 993ms"
          },
          {
            "name": "Repomix Pack (Linux)",
            "value": 984,
            "range": "±39",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 972ms, Q3: 1011ms\nAll times: 966, 968, 968, 969, 969, 972, 974, 974, 976, 979, 984, 986, 990, 998, 1009, 1011, 1013, 1067, 1094, 1233ms"
          },
          {
            "name": "Repomix Pack (Windows)",
            "value": 1191,
            "range": "±26",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 1176ms, Q3: 1202ms\nAll times: 1150, 1158, 1171, 1174, 1174, 1176, 1177, 1179, 1182, 1183, 1191, 1195, 1196, 1199, 1199, 1202, 1204, 1207, 1208, 1242ms"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "koukun0120@gmail.com",
            "name": "Kazuki Yamada",
            "username": "yamadashy"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "f9e91b1cdc229e7a8d29d8a282b11356682f30df",
          "message": "Merge pull request #1951 from yamadashy/ci/actionlint-ubuntu-26-label\n\nci(actionlint): Declare ubuntu-26.04 runner labels",
          "timestamp": "2026-10-25T14:24:42+09:00",
          "tree_id": "42b6ba9d527be084d9085c66257a7445d8745387",
          "url": "https://github.com/yamadashy/repomix/commit/f9e91b1cdc229e7a8d29d8a282b11356682f30df"
        },
        "date": 1792905967972,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "Repomix Pack (macOS)",
            "value": 823,
            "range": "±57",
            "unit": "ms",
            "extra": "Median of 30 runs\nQ1: 800ms, Q3: 857ms\nAll times: 595, 596, 607, 615, 670, 708, 781, 800, 800, 811, 815, 815, 818, 822, 823, 823, 831, 832, 839, 846, 846, 855, 857, 862, 869, 882, 884, 899, 903, 956ms"
          },
          {
            "name": "Repomix Pack (Linux)",
            "value": 556,
            "range": "±24",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 547ms, Q3: 571ms\nAll times: 535, 536, 539, 544, 545, 547, 547, 548, 550, 555, 556, 557, 558, 562, 566, 571, 572, 574, 582, 583ms"
          },
          {
            "name": "Repomix Pack (Windows)",
            "value": 984,
            "range": "±17",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 976ms, Q3: 993ms\nAll times: 960, 962, 972, 973, 974, 976, 979, 980, 983, 984, 984, 986, 986, 988, 993, 993, 994, 995, 1001, 1001ms"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "koukun0120@gmail.com",
            "name": "Kazuki Yamada",
            "username": "yamadashy"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "adb5385110511786a9663c4c456fafbcb9efe968",
          "message": "Merge pull request #1947 from yamadashy/renovate/major-github-actions-major-dependencies\n\nchore(deps): update dependency ubuntu to v26",
          "timestamp": "2026-10-25T14:35:06+09:00",
          "tree_id": "b52d5695125fda240572fff68c6bd84336310c13",
          "url": "https://github.com/yamadashy/repomix/commit/adb5385110511786a9663c4c456fafbcb9efe968"
        },
        "date": 1792906598886,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "Repomix Pack (macOS)",
            "value": 593,
            "range": "±40",
            "unit": "ms",
            "extra": "Median of 30 runs\nQ1: 580ms, Q3: 620ms\nAll times: 563, 566, 568, 569, 578, 579, 579, 580, 584, 585, 586, 586, 587, 590, 592, 593, 596, 598, 601, 603, 608, 614, 620, 630, 634, 634, 667, 678, 746, 774ms"
          },
          {
            "name": "Repomix Pack (Linux)",
            "value": 710,
            "range": "±14",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 703ms, Q3: 717ms\nAll times: 682, 693, 696, 696, 701, 703, 706, 706, 707, 709, 710, 712, 714, 716, 716, 717, 718, 722, 736, 773ms"
          },
          {
            "name": "Repomix Pack (Windows)",
            "value": 1338,
            "range": "±30",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 1331ms, Q3: 1361ms\nAll times: 1313, 1321, 1321, 1327, 1329, 1331, 1331, 1333, 1334, 1337, 1338, 1338, 1341, 1345, 1349, 1361, 1365, 1368, 1388, 1388ms"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "koukun0120@gmail.com",
            "name": "Kazuki Yamada",
            "username": "yamadashy"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "494051be7208549e798f391b96794ac420e406c5",
          "message": "Merge pull request #1952 from yamadashy/feat/mcp-sdk-v2\n\nfeat(mcp): Migrate to MCP TypeScript SDK v2",
          "timestamp": "2026-10-25T14:51:50+09:00",
          "tree_id": "4356d7561e07a49f0ad2e5671c11f6e024ffc85f",
          "url": "https://github.com/yamadashy/repomix/commit/494051be7208549e798f391b96794ac420e406c5"
        },
        "date": 1792907645531,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "Repomix Pack (macOS)",
            "value": 764,
            "range": "±144",
            "unit": "ms",
            "extra": "Median of 30 runs\nQ1: 687ms, Q3: 831ms\nAll times: 580, 623, 626, 630, 640, 660, 661, 687, 715, 725, 729, 740, 748, 761, 761, 764, 766, 766, 793, 796, 801, 822, 831, 836, 855, 861, 879, 894, 940, 1024ms"
          },
          {
            "name": "Repomix Pack (Linux)",
            "value": 945,
            "range": "±24",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 932ms, Q3: 956ms\nAll times: 923, 925, 931, 931, 931, 932, 933, 937, 938, 944, 945, 947, 950, 952, 953, 956, 1010, 1069, 1077, 1112ms"
          },
          {
            "name": "Repomix Pack (Windows)",
            "value": 1380,
            "range": "±26",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 1368ms, Q3: 1394ms\nAll times: 1344, 1349, 1363, 1364, 1366, 1368, 1370, 1377, 1377, 1379, 1380, 1381, 1382, 1384, 1387, 1394, 1395, 1395, 1397, 1412ms"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "koukun0120@gmail.com",
            "name": "Kazuki Yamada",
            "username": "yamadashy"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "bfd05fd119abf9f33a961302a6785a6aee24471b",
          "message": "Merge pull request #1954 from yamadashy/feat/mcp-serve-stdio\n\nfeat(mcp): Serve the 2026-07-28 protocol revision via serveStdio",
          "timestamp": "2026-10-25T15:30:06+09:00",
          "tree_id": "9279252d4bbfc1ffdf0e4f3963fa9638974c1706",
          "url": "https://github.com/yamadashy/repomix/commit/bfd05fd119abf9f33a961302a6785a6aee24471b"
        },
        "date": 1792909934028,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "Repomix Pack (macOS)",
            "value": 564,
            "range": "±39",
            "unit": "ms",
            "extra": "Median of 30 runs\nQ1: 555ms, Q3: 594ms\nAll times: 543, 547, 548, 549, 553, 554, 555, 555, 556, 556, 558, 558, 559, 561, 561, 564, 570, 572, 573, 583, 583, 589, 594, 604, 615, 618, 623, 632, 641, 743ms"
          },
          {
            "name": "Repomix Pack (Linux)",
            "value": 894,
            "range": "±69",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 881ms, Q3: 950ms\nAll times: 868, 871, 874, 880, 881, 881, 881, 885, 888, 889, 894, 897, 901, 903, 907, 950, 993, 1019, 1028, 1060ms"
          },
          {
            "name": "Repomix Pack (Windows)",
            "value": 1268,
            "range": "±24",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 1255ms, Q3: 1279ms\nAll times: 1231, 1241, 1252, 1252, 1255, 1255, 1256, 1259, 1266, 1268, 1268, 1269, 1271, 1273, 1274, 1279, 1282, 1285, 1286, 1288ms"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "koukun0120@gmail.com",
            "name": "Kazuki Yamada",
            "username": "yamadashy"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "6cd4d18f326ea1d8af5a394f1af71b9a4f91f440",
          "message": "Merge pull request #1955 from yamadashy/feat/mcp-progress\n\nfeat(mcp): Send progress notifications from long-running pack tools",
          "timestamp": "2026-10-25T15:55:42+09:00",
          "tree_id": "6632459024c4937a318a7d432d5bff064ed7faf0",
          "url": "https://github.com/yamadashy/repomix/commit/6cd4d18f326ea1d8af5a394f1af71b9a4f91f440"
        },
        "date": 1792911439076,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "Repomix Pack (macOS)",
            "value": 1236,
            "range": "±184",
            "unit": "ms",
            "extra": "Median of 30 runs\nQ1: 1147ms, Q3: 1331ms\nAll times: 864, 971, 973, 1020, 1027, 1108, 1130, 1147, 1148, 1169, 1174, 1177, 1204, 1219, 1221, 1236, 1245, 1251, 1257, 1266, 1285, 1314, 1331, 1376, 1389, 1398, 1414, 1444, 1458, 1461ms"
          },
          {
            "name": "Repomix Pack (Linux)",
            "value": 941,
            "range": "±22",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 936ms, Q3: 958ms\nAll times: 916, 919, 920, 921, 928, 936, 937, 938, 938, 939, 941, 941, 942, 953, 954, 958, 961, 963, 1054, 1086ms"
          },
          {
            "name": "Repomix Pack (Windows)",
            "value": 998,
            "range": "±62",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 983ms, Q3: 1045ms\nAll times: 971, 972, 978, 978, 980, 983, 986, 990, 994, 997, 998, 998, 1002, 1010, 1019, 1045, 1049, 1080, 1143, 1154ms"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "koukun0120@gmail.com",
            "name": "Kazuki Yamada",
            "username": "yamadashy"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "b249b015f96998951b9e857e995be37f76c30f26",
          "message": "Merge pull request #1957 from yamadashy/feat/mcp-icons\n\nfeat(mcp): Advertise server title, website and icons",
          "timestamp": "2026-10-25T16:18:13+09:00",
          "tree_id": "e4b3b0c35dfaba4443cb80f39856302d34e89b2c",
          "url": "https://github.com/yamadashy/repomix/commit/b249b015f96998951b9e857e995be37f76c30f26"
        },
        "date": 1792912807632,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "Repomix Pack (macOS)",
            "value": 854,
            "range": "±165",
            "unit": "ms",
            "extra": "Median of 30 runs\nQ1: 769ms, Q3: 934ms\nAll times: 708, 728, 746, 751, 760, 762, 764, 769, 775, 781, 796, 810, 814, 821, 830, 854, 855, 856, 861, 876, 906, 930, 934, 935, 938, 940, 955, 988, 991, 1187ms"
          },
          {
            "name": "Repomix Pack (Linux)",
            "value": 966,
            "range": "±24",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 961ms, Q3: 985ms\nAll times: 935, 956, 957, 957, 958, 961, 963, 964, 964, 964, 966, 967, 969, 970, 972, 985, 985, 987, 993, 1051ms"
          },
          {
            "name": "Repomix Pack (Windows)",
            "value": 1290,
            "range": "±40",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 1277ms, Q3: 1317ms\nAll times: 1260, 1262, 1267, 1268, 1270, 1277, 1278, 1278, 1279, 1287, 1290, 1298, 1300, 1302, 1304, 1317, 1319, 1321, 1326, 1343ms"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "koukun0120@gmail.com",
            "name": "Kazuki Yamada",
            "username": "yamadashy"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "971c5b2444f9ed181554e0310f937cf60b8e8e14",
          "message": "Merge pull request #1956 from yamadashy/renovate/root-non-major-dependencies\n\nfix(deps): update dependency gpt-tokenizer to ^4.1.0",
          "timestamp": "2026-10-25T16:19:31+09:00",
          "tree_id": "e837692328e38672d0316f209303b54f27b6200a",
          "url": "https://github.com/yamadashy/repomix/commit/971c5b2444f9ed181554e0310f937cf60b8e8e14"
        },
        "date": 1792912913099,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "Repomix Pack (macOS)",
            "value": 845,
            "range": "±255",
            "unit": "ms",
            "extra": "Median of 30 runs\nQ1: 772ms, Q3: 1027ms\nAll times: 689, 691, 731, 741, 742, 744, 747, 772, 785, 786, 794, 809, 812, 825, 837, 845, 857, 862, 870, 939, 940, 991, 1027, 1044, 1092, 1113, 1117, 1125, 1221, 1345ms"
          },
          {
            "name": "Repomix Pack (Linux)",
            "value": 707,
            "range": "±37",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 697ms, Q3: 734ms\nAll times: 687, 692, 694, 696, 697, 697, 697, 698, 698, 706, 707, 708, 708, 712, 734, 734, 812, 832, 834, 853ms"
          },
          {
            "name": "Repomix Pack (Windows)",
            "value": 1358,
            "range": "±27",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 1349ms, Q3: 1376ms\nAll times: 1334, 1335, 1338, 1342, 1345, 1349, 1349, 1351, 1352, 1354, 1358, 1358, 1371, 1372, 1375, 1376, 1380, 1392, 1393, 1393ms"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "koukun0120@gmail.com",
            "name": "Kazuki Yamada",
            "username": "yamadashy"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "b2061b21c3dde918fe99d90356e33051fa1a970a",
          "message": "Merge pull request #1958 from yamadashy/feat/mcp-cancellation\n\nfeat(mcp): Stop long-running pack tools when a request is cancelled",
          "timestamp": "2026-10-25T16:47:17+09:00",
          "tree_id": "d1fd4af2581b8fe84a91587ddeab8c7b32763d55",
          "url": "https://github.com/yamadashy/repomix/commit/b2061b21c3dde918fe99d90356e33051fa1a970a"
        },
        "date": 1792914541036,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "Repomix Pack (macOS)",
            "value": 910,
            "range": "±126",
            "unit": "ms",
            "extra": "Median of 30 runs\nQ1: 870ms, Q3: 996ms\nAll times: 787, 817, 823, 841, 851, 855, 859, 870, 873, 876, 885, 888, 891, 896, 906, 910, 917, 923, 932, 940, 946, 965, 996, 996, 1040, 1054, 1060, 1063, 1078, 1144ms"
          },
          {
            "name": "Repomix Pack (Linux)",
            "value": 932,
            "range": "±85",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 916ms, Q3: 1001ms\nAll times: 910, 912, 913, 913, 916, 916, 920, 921, 929, 932, 932, 935, 937, 944, 944, 1001, 1014, 1024, 1066, 1072ms"
          },
          {
            "name": "Repomix Pack (Windows)",
            "value": 1379,
            "range": "±50",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 1361ms, Q3: 1411ms\nAll times: 1333, 1337, 1344, 1355, 1360, 1361, 1362, 1365, 1368, 1372, 1379, 1386, 1389, 1392, 1403, 1411, 1422, 1438, 1483, 1493ms"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "koukun0120@gmail.com",
            "name": "Kazuki Yamada",
            "username": "yamadashy"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "3ee1eb826273241d52fb8411c678a7891fe56742",
          "message": "Merge pull request #1959 from yamadashy/fix/mcp-max-listeners\n\nfix(core): Avoid spurious MaxListenersExceededWarning with worker pools",
          "timestamp": "2026-10-25T17:42:04+09:00",
          "tree_id": "eeb031b1a878eb769ff5321e611a501b65f88c7e",
          "url": "https://github.com/yamadashy/repomix/commit/3ee1eb826273241d52fb8411c678a7891fe56742"
        },
        "date": 1792917839640,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "Repomix Pack (macOS)",
            "value": 805,
            "range": "±159",
            "unit": "ms",
            "extra": "Median of 30 runs\nQ1: 740ms, Q3: 899ms\nAll times: 643, 662, 697, 697, 706, 721, 732, 740, 741, 748, 748, 754, 764, 774, 805, 805, 806, 810, 826, 834, 852, 884, 899, 905, 918, 928, 933, 951, 957, 1045ms"
          },
          {
            "name": "Repomix Pack (Linux)",
            "value": 731,
            "range": "±20",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 721ms, Q3: 741ms\nAll times: 703, 706, 708, 717, 720, 721, 723, 728, 730, 731, 731, 734, 740, 741, 741, 741, 742, 767, 769, 798ms"
          },
          {
            "name": "Repomix Pack (Windows)",
            "value": 1413,
            "range": "±37",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 1393ms, Q3: 1430ms\nAll times: 1369, 1370, 1381, 1386, 1386, 1393, 1398, 1406, 1406, 1412, 1413, 1421, 1422, 1425, 1426, 1430, 1430, 1435, 1438, 1487ms"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "koukun0120@gmail.com",
            "name": "Kazuki Yamada",
            "username": "yamadashy"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "9fdff328c33fd65d7338a7eb853d781a98991bf5",
          "message": "Merge pull request #1960 from yamadashy/fix/mcp-enforce-security-check\n\nfix(mcp): Enforce secret scan when securityCheck is explicitly true",
          "timestamp": "2026-10-25T20:49:50+09:00",
          "tree_id": "5d4dbf04bc79582cf9433f3d2d9e153b337964c2",
          "url": "https://github.com/yamadashy/repomix/commit/9fdff328c33fd65d7338a7eb853d781a98991bf5"
        },
        "date": 1792929093554,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "Repomix Pack (macOS)",
            "value": 895,
            "range": "±154",
            "unit": "ms",
            "extra": "Median of 30 runs\nQ1: 847ms, Q3: 1001ms\nAll times: 802, 819, 827, 832, 832, 838, 845, 847, 849, 853, 870, 875, 876, 880, 889, 895, 909, 921, 932, 942, 946, 986, 1001, 1007, 1013, 1016, 1026, 1048, 1079, 1106ms"
          },
          {
            "name": "Repomix Pack (Linux)",
            "value": 559,
            "range": "±24",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 542ms, Q3: 566ms\nAll times: 535, 537, 539, 541, 541, 542, 545, 547, 555, 556, 559, 559, 559, 560, 565, 566, 587, 591, 592, 603ms"
          },
          {
            "name": "Repomix Pack (Windows)",
            "value": 1071,
            "range": "±29",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 1065ms, Q3: 1094ms\nAll times: 1042, 1044, 1053, 1054, 1055, 1065, 1066, 1066, 1069, 1069, 1071, 1075, 1075, 1079, 1085, 1094, 1101, 1111, 1113, 1126ms"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "koukun0120@gmail.com",
            "name": "Kazuki Yamada",
            "username": "yamadashy"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "7ae0a5458ce346b0289134bcc0fe4481c8be46d5",
          "message": "Merge pull request #1962 from yamadashy/ci/jev-pr-labeler-permissions\n\nci(labeler): Grant pull-requests write so Jev can label pull requests",
          "timestamp": "2026-10-25T21:22:35+09:00",
          "tree_id": "0904b52f533d048725c94ae37bfc2bbabdd78fd7",
          "url": "https://github.com/yamadashy/repomix/commit/7ae0a5458ce346b0289134bcc0fe4481c8be46d5"
        },
        "date": 1792931038020,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "Repomix Pack (macOS)",
            "value": 502,
            "range": "±39",
            "unit": "ms",
            "extra": "Median of 30 runs\nQ1: 483ms, Q3: 522ms\nAll times: 468, 470, 472, 478, 480, 483, 483, 483, 484, 485, 490, 491, 492, 494, 502, 502, 503, 504, 509, 519, 520, 521, 522, 523, 526, 529, 530, 535, 547, 559ms"
          },
          {
            "name": "Repomix Pack (Linux)",
            "value": 944,
            "range": "±56",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 940ms, Q3: 996ms\nAll times: 925, 927, 933, 935, 937, 940, 941, 942, 943, 944, 944, 951, 953, 957, 975, 996, 1067, 1076, 1087, 1090ms"
          },
          {
            "name": "Repomix Pack (Windows)",
            "value": 824,
            "range": "±22",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 810ms, Q3: 832ms\nAll times: 749, 769, 793, 803, 809, 810, 812, 818, 819, 819, 824, 828, 829, 831, 832, 832, 836, 837, 840, 844ms"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "koukun0120@gmail.com",
            "name": "Kazuki Yamada",
            "username": "yamadashy"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "c72454e738dfddda7dd134b6ad8bd9b5f558ce3d",
          "message": "Merge pull request #1867 from sxh313/fix/mcp-diagnostics-on-stderr\n\nfix(cli): keep --mcp diagnostics off stdout",
          "timestamp": "2026-10-25T22:20:10+09:00",
          "tree_id": "7232412e8d470ee5594d87f655061f7ab00ed08d",
          "url": "https://github.com/yamadashy/repomix/commit/c72454e738dfddda7dd134b6ad8bd9b5f558ce3d"
        },
        "date": 1792934493062,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "Repomix Pack (macOS)",
            "value": 623,
            "range": "±52",
            "unit": "ms",
            "extra": "Median of 30 runs\nQ1: 591ms, Q3: 643ms\nAll times: 558, 567, 570, 577, 583, 586, 589, 591, 594, 600, 609, 615, 618, 618, 622, 623, 623, 625, 632, 632, 640, 642, 643, 645, 649, 656, 718, 722, 849, 903ms"
          },
          {
            "name": "Repomix Pack (Linux)",
            "value": 960,
            "range": "±17",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 952ms, Q3: 969ms\nAll times: 943, 946, 947, 949, 949, 952, 952, 956, 959, 960, 960, 962, 962, 964, 966, 969, 978, 978, 984, 1024ms"
          },
          {
            "name": "Repomix Pack (Windows)",
            "value": 754,
            "range": "±17",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 751ms, Q3: 768ms\nAll times: 720, 734, 734, 740, 743, 751, 753, 754, 754, 754, 754, 755, 757, 758, 765, 768, 774, 776, 779, 808ms"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "koukun0120@gmail.com",
            "name": "Kazuki Yamada",
            "username": "yamadashy"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "232d9317d708f981b1c92d998f64adaf315fbf28",
          "message": "Merge pull request #1865 from sxh313/fix/mcp-quiet-log-level-leak\n\nfix(mcp): Restore the operator log level after quiet packing",
          "timestamp": "2026-10-25T22:50:25+09:00",
          "tree_id": "e598850405fe202d83e7a620dbca96e30c17d788",
          "url": "https://github.com/yamadashy/repomix/commit/232d9317d708f981b1c92d998f64adaf315fbf28"
        },
        "date": 1792936324960,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "Repomix Pack (macOS)",
            "value": 588,
            "range": "±73",
            "unit": "ms",
            "extra": "Median of 30 runs\nQ1: 568ms, Q3: 641ms\nAll times: 554, 556, 558, 559, 559, 564, 566, 568, 568, 571, 572, 575, 576, 581, 584, 588, 591, 592, 597, 603, 611, 637, 641, 648, 651, 660, 667, 685, 697, 715ms"
          },
          {
            "name": "Repomix Pack (Linux)",
            "value": 587,
            "range": "±10",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 583ms, Q3: 593ms\nAll times: 574, 578, 579, 582, 582, 583, 583, 584, 585, 587, 587, 588, 589, 590, 590, 593, 596, 611, 617, 626ms"
          },
          {
            "name": "Repomix Pack (Windows)",
            "value": 1012,
            "range": "±20",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 1000ms, Q3: 1020ms\nAll times: 976, 983, 990, 995, 996, 1000, 1001, 1007, 1008, 1008, 1012, 1014, 1014, 1016, 1017, 1020, 1026, 1033, 1039, 1061ms"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "koukun0120@gmail.com",
            "name": "Kazuki Yamada",
            "username": "yamadashy"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "5f4923b92a6289cb6497666c6945e95752a1df90",
          "message": "Merge pull request #1869 from sxh313/fix/grep-output-context-blocks\n\nfix(mcp): Follow grep separator and prefix semantics in grep_repomix_output output",
          "timestamp": "2026-10-25T23:21:49+09:00",
          "tree_id": "b39b8b83f9f51b810787005808d8a454d3fe12b8",
          "url": "https://github.com/yamadashy/repomix/commit/5f4923b92a6289cb6497666c6945e95752a1df90"
        },
        "date": 1792938211150,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "Repomix Pack (macOS)",
            "value": 972,
            "range": "±329",
            "unit": "ms",
            "extra": "Median of 30 runs\nQ1: 821ms, Q3: 1150ms\nAll times: 622, 624, 651, 693, 743, 802, 810, 821, 822, 843, 855, 887, 889, 921, 962, 972, 1007, 1015, 1035, 1073, 1132, 1142, 1150, 1166, 1186, 1224, 1250, 1282, 1381, 1512ms"
          },
          {
            "name": "Repomix Pack (Linux)",
            "value": 972,
            "range": "±54",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 948ms, Q3: 1002ms\nAll times: 929, 931, 940, 946, 947, 948, 949, 950, 955, 957, 972, 975, 981, 983, 998, 1002, 1058, 1114, 1127, 1167ms"
          },
          {
            "name": "Repomix Pack (Windows)",
            "value": 1329,
            "range": "±19",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 1327ms, Q3: 1346ms\nAll times: 1312, 1320, 1320, 1323, 1326, 1327, 1328, 1328, 1329, 1329, 1329, 1330, 1335, 1344, 1346, 1346, 1350, 1358, 1364, 1367ms"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "koukun0120@gmail.com",
            "name": "Kazuki Yamada",
            "username": "yamadashy"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "4f67709b4b77a949f37ad96cdacd130e289e8bbd",
          "message": "Merge pull request #1963 from yamadashy/fix/ignore-trailing-wildcard\n\nfix(core): Exclude files matched by ignore patterns ending in a wildcard",
          "timestamp": "2026-10-26T00:01:28+09:00",
          "tree_id": "7307f42797f86c2b1eec2d73e8d11805331410a0",
          "url": "https://github.com/yamadashy/repomix/commit/4f67709b4b77a949f37ad96cdacd130e289e8bbd"
        },
        "date": 1792940634958,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "Repomix Pack (macOS)",
            "value": 713,
            "range": "±168",
            "unit": "ms",
            "extra": "Median of 30 runs\nQ1: 620ms, Q3: 788ms\nAll times: 566, 569, 580, 597, 598, 599, 605, 620, 645, 649, 649, 655, 684, 690, 695, 713, 719, 719, 720, 730, 762, 767, 788, 839, 850, 860, 890, 983, 1109, 1268ms"
          },
          {
            "name": "Repomix Pack (Linux)",
            "value": 958,
            "range": "±29",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 947ms, Q3: 976ms\nAll times: 937, 939, 939, 944, 946, 947, 950, 953, 955, 958, 958, 962, 965, 965, 970, 976, 987, 996, 1030, 1069ms"
          },
          {
            "name": "Repomix Pack (Windows)",
            "value": 1302,
            "range": "±24",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 1298ms, Q3: 1322ms\nAll times: 1273, 1279, 1286, 1289, 1289, 1298, 1299, 1300, 1301, 1301, 1302, 1303, 1304, 1310, 1314, 1322, 1327, 1333, 1334, 1342ms"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "koukun0120@gmail.com",
            "name": "Kazuki Yamada",
            "username": "yamadashy"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "1691ef9fee4bfcca088a990584f92f8c2294c1c6",
          "message": "Merge pull request #1921 from lorenzozanee/fix/split-output-self-ignore\n\nfix(core): Ignore numbered split output files during input discovery",
          "timestamp": "2026-10-26T00:16:47+09:00",
          "tree_id": "4a243fd0d3adad7b62b1e8d1c82b8dcdfc0abcd2",
          "url": "https://github.com/yamadashy/repomix/commit/1691ef9fee4bfcca088a990584f92f8c2294c1c6"
        },
        "date": 1792941492861,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "Repomix Pack (macOS)",
            "value": 667,
            "range": "±77",
            "unit": "ms",
            "extra": "Median of 30 runs\nQ1: 626ms, Q3: 703ms\nAll times: 593, 610, 617, 618, 619, 623, 625, 626, 629, 630, 631, 633, 641, 642, 648, 667, 670, 673, 673, 678, 680, 682, 703, 707, 735, 738, 740, 753, 784, 819ms"
          },
          {
            "name": "Repomix Pack (Linux)",
            "value": 973,
            "range": "±46",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 964ms, Q3: 1010ms\nAll times: 941, 945, 954, 956, 963, 964, 966, 967, 971, 971, 973, 981, 983, 986, 989, 1010, 1016, 1072, 1088, 1109ms"
          },
          {
            "name": "Repomix Pack (Windows)",
            "value": 781,
            "range": "±30",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 774ms, Q3: 804ms\nAll times: 762, 767, 770, 772, 773, 774, 777, 777, 779, 781, 781, 788, 795, 802, 802, 804, 807, 812, 815, 825ms"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "koukun0120@gmail.com",
            "name": "Kazuki Yamada",
            "username": "yamadashy"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "3f72927c07336192265b140fbab408e8a6097125",
          "message": "Merge pull request #1875 from sxh313/fix/quiet-keeps-fatal-errors\n\nfix(cli): Keep fatal errors visible under --quiet and --stdout",
          "timestamp": "2026-10-26T00:34:12+09:00",
          "tree_id": "ab5d8ef56ddaf334fb4a2c5dd76aaf48fe3c1143",
          "url": "https://github.com/yamadashy/repomix/commit/3f72927c07336192265b140fbab408e8a6097125"
        },
        "date": 1792942541009,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "Repomix Pack (macOS)",
            "value": 880,
            "range": "±174",
            "unit": "ms",
            "extra": "Median of 30 runs\nQ1: 768ms, Q3: 942ms\nAll times: 593, 647, 696, 698, 716, 764, 767, 768, 811, 824, 838, 839, 847, 864, 878, 880, 886, 895, 899, 899, 899, 937, 942, 953, 958, 971, 986, 1017, 1017, 1052ms"
          },
          {
            "name": "Repomix Pack (Linux)",
            "value": 985,
            "range": "±33",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 976ms, Q3: 1009ms\nAll times: 967, 971, 973, 974, 974, 976, 979, 982, 982, 985, 985, 990, 991, 999, 999, 1009, 1021, 1030, 1032, 1093ms"
          },
          {
            "name": "Repomix Pack (Windows)",
            "value": 1385,
            "range": "±33",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 1365ms, Q3: 1398ms\nAll times: 1345, 1354, 1362, 1362, 1364, 1365, 1380, 1381, 1382, 1383, 1385, 1385, 1390, 1392, 1393, 1398, 1400, 1407, 1416, 1430ms"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "koukun0120@gmail.com",
            "name": "Kazuki Yamada",
            "username": "yamadashy"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "a835271f41701245ee24b3c8ba162c5abb3d6f12",
          "message": "Merge pull request #1912 from plox-sumit/fix/css-url-not-a-comment\n\nfix(core): Keep unquoted URLs when removing CSS comments",
          "timestamp": "2026-10-26T00:46:24+09:00",
          "tree_id": "fd64bb51e822dc842be1218667d7a55f4a3bd732",
          "url": "https://github.com/yamadashy/repomix/commit/a835271f41701245ee24b3c8ba162c5abb3d6f12"
        },
        "date": 1792943288439,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "Repomix Pack (macOS)",
            "value": 504,
            "range": "±22",
            "unit": "ms",
            "extra": "Median of 30 runs\nQ1: 497ms, Q3: 519ms\nAll times: 484, 486, 490, 490, 491, 495, 497, 497, 497, 497, 499, 500, 500, 501, 503, 504, 506, 507, 507, 510, 516, 517, 519, 521, 525, 535, 536, 549, 550, 555ms"
          },
          {
            "name": "Repomix Pack (Linux)",
            "value": 955,
            "range": "±28",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 936ms, Q3: 964ms\nAll times: 920, 929, 931, 932, 934, 936, 940, 942, 953, 953, 955, 955, 956, 959, 960, 964, 971, 978, 981, 990ms"
          },
          {
            "name": "Repomix Pack (Windows)",
            "value": 1363,
            "range": "±39",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 1355ms, Q3: 1394ms\nAll times: 1340, 1350, 1350, 1354, 1355, 1355, 1358, 1358, 1359, 1360, 1363, 1363, 1368, 1368, 1387, 1394, 1396, 1408, 1438, 1689ms"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "koukun0120@gmail.com",
            "name": "Kazuki Yamada",
            "username": "yamadashy"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "961da3826d55927fe6b034b5784c48610caadd88",
          "message": "Merge pull request #1964 from yamadashy/chore/node-24.22.1\n\nchore(deps): Bump Node to 24.22.1",
          "timestamp": "2026-10-28T23:55:46+09:00",
          "tree_id": "ac425b7aced4c1a51a507d2123165470d97b3408",
          "url": "https://github.com/yamadashy/repomix/commit/961da3826d55927fe6b034b5784c48610caadd88"
        },
        "date": 1793199455960,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "Repomix Pack (macOS)",
            "value": 1103,
            "range": "±179",
            "unit": "ms",
            "extra": "Median of 30 runs\nQ1: 1007ms, Q3: 1186ms\nAll times: 879, 906, 917, 937, 977, 979, 994, 1007, 1007, 1041, 1046, 1071, 1076, 1082, 1082, 1103, 1115, 1124, 1148, 1156, 1160, 1167, 1186, 1216, 1220, 1242, 1263, 1286, 1318, 1538ms"
          },
          {
            "name": "Repomix Pack (Linux)",
            "value": 1012,
            "range": "±19",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 1004ms, Q3: 1023ms\nAll times: 980, 989, 998, 1000, 1000, 1004, 1007, 1007, 1007, 1011, 1012, 1014, 1017, 1021, 1023, 1023, 1033, 1033, 1039, 1045ms"
          },
          {
            "name": "Repomix Pack (Windows)",
            "value": 1322,
            "range": "±38",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 1314ms, Q3: 1352ms\nAll times: 1291, 1300, 1301, 1311, 1311, 1314, 1317, 1319, 1319, 1322, 1322, 1323, 1331, 1338, 1339, 1352, 1356, 1356, 1374, 1418ms"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "koukun0120@gmail.com",
            "name": "Kazuki Yamada",
            "username": "yamadashy"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "7d7b28bf3e651e2f34a284ca9c91074edfe1b88d",
          "message": "Merge pull request #1965 from yamadashy/fix/remove-comments-url-scss-vue\n\nfix(core): Keep URLs when removing comments in SCSS, Less, Vue and Svelte",
          "timestamp": "2026-10-29T00:24:00+09:00",
          "tree_id": "6ac07004615f042bb3a5b5f73114540c20ee2424",
          "url": "https://github.com/yamadashy/repomix/commit/7d7b28bf3e651e2f34a284ca9c91074edfe1b88d"
        },
        "date": 1793201142823,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "Repomix Pack (macOS)",
            "value": 985,
            "range": "±75",
            "unit": "ms",
            "extra": "Median of 30 runs\nQ1: 943ms, Q3: 1018ms\nAll times: 851, 853, 877, 885, 891, 911, 917, 943, 950, 951, 957, 959, 971, 974, 981, 985, 1000, 1001, 1001, 1002, 1008, 1016, 1018, 1019, 1028, 1039, 1045, 1056, 1068, 1372ms"
          },
          {
            "name": "Repomix Pack (Linux)",
            "value": 991,
            "range": "±23",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 975ms, Q3: 998ms\nAll times: 959, 971, 973, 973, 974, 975, 978, 982, 986, 990, 991, 993, 995, 997, 998, 998, 1003, 1012, 1017, 1028ms"
          },
          {
            "name": "Repomix Pack (Windows)",
            "value": 1416,
            "range": "±37",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 1405ms, Q3: 1442ms\nAll times: 1379, 1389, 1392, 1399, 1399, 1405, 1406, 1407, 1412, 1415, 1416, 1419, 1423, 1431, 1431, 1442, 1449, 1450, 1451, 1489ms"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "koukun0120@gmail.com",
            "name": "Kazuki Yamada",
            "username": "yamadashy"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "84ff9d2fcb2020f15dc9587392305d30ccb05307",
          "message": "Merge pull request #1967 from yamadashy/renovate/browser-non-major-dependencies\n\nchore(deps): update dependency @types/chrome to ^0.3.6",
          "timestamp": "2026-10-31T21:04:25+09:00",
          "tree_id": "fb5f07a91333b81a312c24758819748caac8d927",
          "url": "https://github.com/yamadashy/repomix/commit/84ff9d2fcb2020f15dc9587392305d30ccb05307"
        },
        "date": 1793448349424,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "Repomix Pack (macOS)",
            "value": 782,
            "range": "±164",
            "unit": "ms",
            "extra": "Median of 30 runs\nQ1: 698ms, Q3: 862ms\nAll times: 593, 600, 615, 638, 650, 663, 693, 698, 704, 719, 732, 740, 743, 773, 779, 782, 786, 792, 796, 813, 835, 838, 862, 870, 883, 896, 954, 997, 1068, 1206ms"
          },
          {
            "name": "Repomix Pack (Linux)",
            "value": 977,
            "range": "±13",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 970ms, Q3: 983ms\nAll times: 958, 960, 963, 967, 968, 970, 972, 973, 976, 976, 977, 978, 979, 981, 982, 983, 995, 997, 999, 1002ms"
          },
          {
            "name": "Repomix Pack (Windows)",
            "value": 820,
            "range": "±50",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 799ms, Q3: 849ms\nAll times: 772, 776, 784, 790, 795, 799, 802, 803, 805, 806, 820, 821, 826, 827, 840, 849, 852, 903, 911, 927ms"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "koukun0120@gmail.com",
            "name": "Kazuki Yamada",
            "username": "yamadashy"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "0900b7a32de8758ce9fa744ff7aae4ee0aeff014",
          "message": "Merge pull request #1968 from yamadashy/renovate/github-actions-non-major-dependencies\n\nchore(deps): update github-actions non-major dependencies",
          "timestamp": "2026-10-31T21:04:34+09:00",
          "tree_id": "3bbbcdd0d29c67e5f62b0986ed3686e97f51044a",
          "url": "https://github.com/yamadashy/repomix/commit/0900b7a32de8758ce9fa744ff7aae4ee0aeff014"
        },
        "date": 1793448453539,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "Repomix Pack (macOS)",
            "value": 765,
            "range": "±131",
            "unit": "ms",
            "extra": "Median of 30 runs\nQ1: 732ms, Q3: 863ms\nAll times: 658, 690, 718, 721, 722, 727, 728, 732, 733, 739, 742, 743, 744, 744, 750, 765, 772, 772, 779, 797, 823, 860, 863, 867, 882, 909, 910, 943, 1030, 1066ms"
          },
          {
            "name": "Repomix Pack (Linux)",
            "value": 984,
            "range": "±15",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 975ms, Q3: 990ms\nAll times: 965, 971, 974, 975, 975, 975, 976, 978, 982, 983, 984, 985, 987, 987, 988, 990, 991, 992, 992, 997ms"
          },
          {
            "name": "Repomix Pack (Windows)",
            "value": 1057,
            "range": "±73",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 1042ms, Q3: 1115ms\nAll times: 1020, 1034, 1036, 1038, 1039, 1042, 1042, 1045, 1049, 1052, 1057, 1060, 1066, 1079, 1112, 1115, 1122, 1143, 1187, 1239ms"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "koukun0120@gmail.com",
            "name": "Kazuki Yamada",
            "username": "yamadashy"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "314f446ba6a2ab364bb21b711ff33cca8e9b1f61",
          "message": "Merge pull request #1975 from yamadashy/fix/skip-negated-ignore-patterns\n\nfix(core): Skip negated custom ignore patterns instead of inverting them",
          "timestamp": "2026-10-31T23:34:24+09:00",
          "tree_id": "b5fb3afe33e342de9d3d2cd451aaeead93086bce",
          "url": "https://github.com/yamadashy/repomix/commit/314f446ba6a2ab364bb21b711ff33cca8e9b1f61"
        },
        "date": 1793457367983,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "Repomix Pack (macOS)",
            "value": 1234,
            "range": "±301",
            "unit": "ms",
            "extra": "Median of 30 runs\nQ1: 1074ms, Q3: 1375ms\nAll times: 852, 966, 976, 1010, 1045, 1056, 1060, 1074, 1105, 1124, 1131, 1147, 1190, 1206, 1228, 1234, 1239, 1291, 1309, 1311, 1341, 1362, 1375, 1388, 1415, 1416, 1418, 1420, 1603, 1765ms"
          },
          {
            "name": "Repomix Pack (Linux)",
            "value": 760,
            "range": "±24",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 752ms, Q3: 776ms\nAll times: 734, 735, 737, 743, 749, 752, 756, 756, 757, 758, 760, 761, 773, 775, 775, 776, 778, 786, 839, 868ms"
          },
          {
            "name": "Repomix Pack (Windows)",
            "value": 1376,
            "range": "±33",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 1365ms, Q3: 1398ms\nAll times: 1352, 1360, 1362, 1363, 1364, 1365, 1366, 1368, 1372, 1372, 1376, 1378, 1391, 1392, 1397, 1398, 1409, 1409, 1418, 1436ms"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "koukun0120@gmail.com",
            "name": "Kazuki Yamada",
            "username": "yamadashy"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "62034ad8b43c4fc2e3af60d5529cc29bf654867d",
          "message": "Merge pull request #1970 from yamadashy/renovate/root-non-major-dependencies\n\nfix(deps): update root non-major dependencies",
          "timestamp": "2026-11-01T01:23:52+09:00",
          "tree_id": "3882a196eef6d97c0a1b9a40a44b8bc75d8d18d5",
          "url": "https://github.com/yamadashy/repomix/commit/62034ad8b43c4fc2e3af60d5529cc29bf654867d"
        },
        "date": 1793463936896,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "Repomix Pack (macOS)",
            "value": 485,
            "range": "±54",
            "unit": "ms",
            "extra": "Median of 30 runs\nQ1: 462ms, Q3: 516ms\nAll times: 452, 454, 456, 456, 460, 461, 462, 462, 462, 463, 464, 468, 474, 479, 481, 485, 490, 493, 494, 499, 500, 507, 516, 517, 519, 520, 521, 525, 527, 562ms"
          },
          {
            "name": "Repomix Pack (Linux)",
            "value": 985,
            "range": "±22",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 975ms, Q3: 997ms\nAll times: 955, 957, 961, 964, 973, 975, 977, 981, 981, 983, 985, 989, 991, 995, 996, 997, 1000, 1005, 1005, 1052ms"
          },
          {
            "name": "Repomix Pack (Windows)",
            "value": 1161,
            "range": "±12",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 1157ms, Q3: 1169ms\nAll times: 1134, 1136, 1147, 1151, 1156, 1157, 1157, 1158, 1159, 1161, 1161, 1162, 1165, 1165, 1167, 1169, 1172, 1174, 1175, 1200ms"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "koukun0120@gmail.com",
            "name": "Kazuki Yamada",
            "username": "yamadashy"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "c4cbbf27611d4b6559435c3096888619c1e0551d",
          "message": "Merge pull request #1941 from feiiiiii5/fix/token-count-tree-zero\n\nfix(cli): honor a zero token-count-tree threshold",
          "timestamp": "2026-11-01T01:29:43+09:00",
          "tree_id": "23d4a00899a9d89f622033ae37fe5ddb5cbd6573",
          "url": "https://github.com/yamadashy/repomix/commit/c4cbbf27611d4b6559435c3096888619c1e0551d"
        },
        "date": 1793464293251,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "Repomix Pack (macOS)",
            "value": 1041,
            "range": "±292",
            "unit": "ms",
            "extra": "Median of 30 runs\nQ1: 905ms, Q3: 1197ms\nAll times: 793, 827, 834, 843, 873, 885, 901, 905, 906, 914, 962, 973, 1006, 1010, 1027, 1041, 1044, 1055, 1055, 1097, 1158, 1176, 1197, 1265, 1342, 1409, 1422, 1501, 1613, 1668ms"
          },
          {
            "name": "Repomix Pack (Linux)",
            "value": 1013,
            "range": "±21",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 1003ms, Q3: 1024ms\nAll times: 985, 989, 998, 1001, 1003, 1003, 1004, 1009, 1012, 1013, 1013, 1015, 1016, 1017, 1021, 1024, 1028, 1034, 1035, 1037ms"
          },
          {
            "name": "Repomix Pack (Windows)",
            "value": 1394,
            "range": "±48",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 1379ms, Q3: 1427ms\nAll times: 1357, 1357, 1373, 1377, 1378, 1379, 1383, 1388, 1392, 1393, 1394, 1404, 1404, 1413, 1416, 1427, 1439, 1470, 1494, 1788ms"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "koukun0120@gmail.com",
            "name": "Kazuki Yamada",
            "username": "yamadashy"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "b8cbfab4cd32a84d1db4a9f905c6a1678b403a68",
          "message": "Merge pull request #1940 from feiiiiii5/fix/git-log-raw-unicode-paths\n\nfix(git): keep non-ASCII file names raw in git logs",
          "timestamp": "2026-11-01T01:32:22+09:00",
          "tree_id": "196290a2c0028ce0f310560f99b334f7a1e242c7",
          "url": "https://github.com/yamadashy/repomix/commit/b8cbfab4cd32a84d1db4a9f905c6a1678b403a68"
        },
        "date": 1793464468698,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "Repomix Pack (macOS)",
            "value": 921,
            "range": "±333",
            "unit": "ms",
            "extra": "Median of 30 runs\nQ1: 802ms, Q3: 1135ms\nAll times: 689, 755, 764, 772, 777, 784, 797, 802, 802, 806, 815, 835, 859, 894, 910, 921, 932, 939, 942, 991, 1037, 1121, 1135, 1166, 1192, 1251, 1251, 1308, 1359, 1595ms"
          },
          {
            "name": "Repomix Pack (Linux)",
            "value": 590,
            "range": "±75",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 581ms, Q3: 656ms\nAll times: 568, 570, 572, 579, 580, 581, 582, 584, 588, 589, 590, 597, 612, 619, 646, 656, 666, 671, 681, 700ms"
          },
          {
            "name": "Repomix Pack (Windows)",
            "value": 1009,
            "range": "±15",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 1003ms, Q3: 1018ms\nAll times: 987, 992, 996, 997, 999, 1003, 1004, 1004, 1009, 1009, 1009, 1010, 1011, 1011, 1014, 1018, 1025, 1033, 1037, 1209ms"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "koukun0120@gmail.com",
            "name": "Kazuki Yamada",
            "username": "yamadashy"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "2050e90141b01a1fa40bb278f170057ff67eb157",
          "message": "Merge pull request #1910 from plox-sumit/test/token-budget-locale\n\ntest(cli): Build the token budget expectation with the machine's locale",
          "timestamp": "2026-11-01T01:34:18+09:00",
          "tree_id": "e05f613765e485a4c462aec8fc41864bcfc82b16",
          "url": "https://github.com/yamadashy/repomix/commit/2050e90141b01a1fa40bb278f170057ff67eb157"
        },
        "date": 1793464590762,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "Repomix Pack (macOS)",
            "value": 796,
            "range": "±247",
            "unit": "ms",
            "extra": "Median of 30 runs\nQ1: 702ms, Q3: 949ms\nAll times: 630, 651, 677, 685, 689, 699, 701, 702, 712, 723, 725, 732, 732, 768, 781, 796, 821, 848, 849, 852, 856, 861, 949, 955, 965, 971, 988, 1005, 1006, 1045ms"
          },
          {
            "name": "Repomix Pack (Linux)",
            "value": 629,
            "range": "±19",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 617ms, Q3: 636ms\nAll times: 597, 608, 609, 613, 616, 617, 618, 622, 627, 629, 629, 630, 632, 634, 635, 636, 637, 637, 638, 649ms"
          },
          {
            "name": "Repomix Pack (Windows)",
            "value": 1389,
            "range": "±28",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 1371ms, Q3: 1399ms\nAll times: 1329, 1348, 1357, 1358, 1368, 1371, 1374, 1374, 1375, 1380, 1389, 1389, 1391, 1395, 1396, 1399, 1403, 1411, 1417, 1428ms"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "koukun0120@gmail.com",
            "name": "Kazuki Yamada",
            "username": "yamadashy"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "702b698f7011e5c30f6be44d2486f9d20bbe8f0e",
          "message": "Merge pull request #1971 from yamadashy/renovate/major-browser-major-dependencies\n\nchore(deps): update dependency @types/node to v26",
          "timestamp": "2026-11-01T11:45:45+09:00",
          "tree_id": "5129fc9fbfb87573d1b19e4668c79ae0d855f010",
          "url": "https://github.com/yamadashy/repomix/commit/702b698f7011e5c30f6be44d2486f9d20bbe8f0e"
        },
        "date": 1793501263772,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "Repomix Pack (macOS)",
            "value": 552,
            "range": "±43",
            "unit": "ms",
            "extra": "Median of 30 runs\nQ1: 535ms, Q3: 578ms\nAll times: 503, 510, 513, 515, 521, 529, 530, 535, 537, 544, 545, 547, 549, 550, 550, 552, 552, 556, 561, 565, 566, 575, 578, 580, 588, 605, 613, 634, 672, 719ms"
          },
          {
            "name": "Repomix Pack (Linux)",
            "value": 980,
            "range": "±14",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 971ms, Q3: 985ms\nAll times: 956, 962, 963, 964, 964, 971, 971, 973, 974, 978, 980, 981, 981, 984, 985, 985, 991, 995, 1001, 1034ms"
          },
          {
            "name": "Repomix Pack (Windows)",
            "value": 1207,
            "range": "±27",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 1201ms, Q3: 1228ms\nAll times: 1185, 1187, 1189, 1194, 1200, 1201, 1201, 1202, 1203, 1203, 1207, 1214, 1218, 1222, 1225, 1228, 1230, 1237, 1257, 1275ms"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "koukun0120@gmail.com",
            "name": "Kazuki Yamada",
            "username": "yamadashy"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "1284fdd87e263247bb8e5bd7249f6174242536d8",
          "message": "Merge pull request #1976 from yamadashy/chore/types-node-26\n\nchore(deps): Update @types/node to v26",
          "timestamp": "2026-11-01T11:46:20+09:00",
          "tree_id": "2cbb9640c609d3a2096c7fbec61baae968bd569d",
          "url": "https://github.com/yamadashy/repomix/commit/1284fdd87e263247bb8e5bd7249f6174242536d8"
        },
        "date": 1793501392171,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "Repomix Pack (macOS)",
            "value": 513,
            "range": "±41",
            "unit": "ms",
            "extra": "Median of 30 runs\nQ1: 501ms, Q3: 542ms\nAll times: 492, 495, 499, 499, 499, 500, 500, 501, 502, 506, 506, 507, 508, 508, 511, 513, 517, 521, 523, 534, 540, 541, 542, 544, 545, 546, 548, 554, 561, 590ms"
          },
          {
            "name": "Repomix Pack (Linux)",
            "value": 1001,
            "range": "±61",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 990ms, Q3: 1051ms\nAll times: 954, 981, 986, 987, 990, 990, 993, 993, 996, 997, 1001, 1001, 1003, 1007, 1034, 1051, 1070, 1118, 1125, 1151ms"
          },
          {
            "name": "Repomix Pack (Windows)",
            "value": 1272,
            "range": "±46",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 1252ms, Q3: 1298ms\nAll times: 1242, 1244, 1247, 1248, 1251, 1252, 1254, 1265, 1267, 1268, 1272, 1275, 1279, 1293, 1295, 1298, 1300, 1302, 1317, 1322ms"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "koukun0120@gmail.com",
            "name": "Kazuki Yamada",
            "username": "yamadashy"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "751fe184f92c7d659e8b97930f7df3a7119519b5",
          "message": "Merge pull request #1978 from yamadashy/renovate/github-actions-non-major-dependencies\n\nchore(deps): update anthropics/claude-code-action action to v1.0.262",
          "timestamp": "2026-11-01T12:43:37+09:00",
          "tree_id": "43dc88ef55f2b5f11ceb9ff8261d434cde0b8efa",
          "url": "https://github.com/yamadashy/repomix/commit/751fe184f92c7d659e8b97930f7df3a7119519b5"
        },
        "date": 1793504702230,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "Repomix Pack (macOS)",
            "value": 568,
            "range": "±41",
            "unit": "ms",
            "extra": "Median of 30 runs\nQ1: 544ms, Q3: 585ms\nAll times: 496, 510, 522, 524, 527, 534, 537, 544, 544, 558, 563, 564, 564, 566, 567, 568, 569, 571, 572, 574, 578, 581, 585, 588, 594, 596, 597, 607, 616, 624ms"
          },
          {
            "name": "Repomix Pack (Linux)",
            "value": 1017,
            "range": "±22",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 1011ms, Q3: 1033ms\nAll times: 1005, 1005, 1006, 1006, 1009, 1011, 1012, 1014, 1014, 1016, 1017, 1022, 1026, 1026, 1029, 1033, 1044, 1045, 1048, 1055ms"
          },
          {
            "name": "Repomix Pack (Windows)",
            "value": 1380,
            "range": "±17",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 1370ms, Q3: 1387ms\nAll times: 1351, 1353, 1363, 1365, 1370, 1370, 1373, 1374, 1377, 1379, 1380, 1381, 1382, 1385, 1385, 1387, 1396, 1404, 1416, 1434ms"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "koukun0120@gmail.com",
            "name": "Kazuki Yamada",
            "username": "yamadashy"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "09a864ed5281885bc90a5ced05618d15e09b0351",
          "message": "Merge pull request #1977 from yamadashy/dependabot/npm_and_yarn/npm_and_yarn-e068ba0893\n\nchore(deps): bump the npm_and_yarn group across 2 directories with 2 updates",
          "timestamp": "2026-11-01T14:22:18+09:00",
          "tree_id": "fcc782069f00ead14d7a708e07ca0fb0fa68de3c",
          "url": "https://github.com/yamadashy/repomix/commit/09a864ed5281885bc90a5ced05618d15e09b0351"
        },
        "date": 1793510647024,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "Repomix Pack (macOS)",
            "value": 792,
            "range": "±231",
            "unit": "ms",
            "extra": "Median of 30 runs\nQ1: 684ms, Q3: 915ms\nAll times: 594, 602, 604, 624, 648, 669, 678, 684, 697, 710, 711, 733, 739, 749, 778, 792, 809, 830, 834, 836, 847, 895, 915, 949, 954, 975, 1006, 1013, 1048, 1088ms"
          },
          {
            "name": "Repomix Pack (Linux)",
            "value": 967,
            "range": "±18",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 960ms, Q3: 978ms\nAll times: 947, 952, 955, 960, 960, 960, 960, 961, 963, 966, 967, 970, 976, 977, 977, 978, 982, 982, 983, 985ms"
          },
          {
            "name": "Repomix Pack (Windows)",
            "value": 1324,
            "range": "±26",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 1311ms, Q3: 1337ms\nAll times: 1283, 1286, 1297, 1307, 1310, 1311, 1312, 1314, 1317, 1318, 1324, 1326, 1330, 1330, 1331, 1337, 1339, 1341, 1348, 1348ms"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "koukun0120@gmail.com",
            "name": "Kazuki Yamada",
            "username": "yamadashy"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "ccbd7326ef3e5fd0ac9f54c97b966e91b3351c61",
          "message": "Merge pull request #1922 from lux-liang/fix/windows-stdin-nested-paths\n\nfix(core): Preserve nested stdin paths on Windows",
          "timestamp": "2026-11-01T14:46:50+09:00",
          "tree_id": "3f43c5cd59db585949b0a9ad1d0dad5af014e3dd",
          "url": "https://github.com/yamadashy/repomix/commit/ccbd7326ef3e5fd0ac9f54c97b966e91b3351c61"
        },
        "date": 1793512109397,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "Repomix Pack (macOS)",
            "value": 860,
            "range": "±213",
            "unit": "ms",
            "extra": "Median of 30 runs\nQ1: 761ms, Q3: 974ms\nAll times: 634, 668, 682, 683, 713, 726, 741, 761, 764, 818, 824, 827, 836, 842, 851, 860, 884, 889, 904, 941, 942, 955, 974, 1011, 1040, 1045, 1049, 1058, 1103, 1262ms"
          },
          {
            "name": "Repomix Pack (Linux)",
            "value": 759,
            "range": "±26",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 745ms, Q3: 771ms\nAll times: 736, 736, 739, 740, 745, 745, 749, 750, 753, 754, 759, 759, 760, 761, 767, 771, 788, 791, 792, 807ms"
          },
          {
            "name": "Repomix Pack (Windows)",
            "value": 1380,
            "range": "±22",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 1363ms, Q3: 1385ms\nAll times: 1346, 1357, 1359, 1359, 1362, 1363, 1363, 1368, 1370, 1376, 1380, 1382, 1382, 1383, 1384, 1385, 1388, 1393, 1396, 1406ms"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "koukun0120@gmail.com",
            "name": "Kazuki Yamada",
            "username": "yamadashy"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "4b1ec1d570051682c36fc473d2027334b876c415",
          "message": "Merge pull request #1979 from yamadashy/fix/git-diff-quotepath\n\nfix(git): Keep non-ASCII file names raw in git diffs",
          "timestamp": "2026-11-01T14:48:58+09:00",
          "tree_id": "b8b5c0b4d12b0c1f3479753bee31e0dd0f40a8fc",
          "url": "https://github.com/yamadashy/repomix/commit/4b1ec1d570051682c36fc473d2027334b876c415"
        },
        "date": 1793512252180,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "Repomix Pack (macOS)",
            "value": 996,
            "range": "±233",
            "unit": "ms",
            "extra": "Median of 30 runs\nQ1: 897ms, Q3: 1130ms\nAll times: 840, 869, 874, 881, 886, 892, 894, 897, 906, 923, 923, 925, 957, 963, 967, 996, 1012, 1018, 1090, 1094, 1105, 1107, 1130, 1132, 1170, 1228, 1250, 1292, 1395, 1481ms"
          },
          {
            "name": "Repomix Pack (Linux)",
            "value": 996,
            "range": "±11",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 988ms, Q3: 999ms\nAll times: 976, 985, 985, 986, 987, 988, 989, 993, 994, 995, 996, 996, 996, 997, 998, 999, 999, 1009, 1015, 1020ms"
          },
          {
            "name": "Repomix Pack (Windows)",
            "value": 1040,
            "range": "±39",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 1022ms, Q3: 1061ms\nAll times: 1015, 1016, 1017, 1018, 1019, 1022, 1022, 1028, 1029, 1037, 1040, 1040, 1045, 1051, 1056, 1061, 1063, 1068, 1083, 1087ms"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "koukun0120@gmail.com",
            "name": "Kazuki Yamada",
            "username": "yamadashy"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "08155d5bee3b80b98df17902dbd23ff7ad392253",
          "message": "Merge pull request #1981 from yamadashy/chore/coderabbit-config\n\nchore(ci): Trim CodeRabbit reviews that duplicate CI or add noise",
          "timestamp": "2026-11-01T15:11:29+09:00",
          "tree_id": "0428ee3dff7fd34b8aa50606fa4ebdffd82da99d",
          "url": "https://github.com/yamadashy/repomix/commit/08155d5bee3b80b98df17902dbd23ff7ad392253"
        },
        "date": 1793513582817,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "Repomix Pack (macOS)",
            "value": 710,
            "range": "±148",
            "unit": "ms",
            "extra": "Median of 30 runs\nQ1: 657ms, Q3: 805ms\nAll times: 642, 645, 646, 647, 650, 651, 653, 657, 668, 671, 679, 684, 702, 707, 708, 710, 719, 744, 754, 764, 790, 793, 805, 821, 821, 839, 877, 883, 891, 949ms"
          },
          {
            "name": "Repomix Pack (Linux)",
            "value": 883,
            "range": "±62",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 872ms, Q3: 934ms\nAll times: 858, 863, 868, 869, 870, 872, 872, 875, 875, 876, 883, 887, 888, 899, 903, 934, 955, 1039, 1040, 1063ms"
          },
          {
            "name": "Repomix Pack (Windows)",
            "value": 1368,
            "range": "±21",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 1356ms, Q3: 1377ms\nAll times: 1333, 1343, 1349, 1351, 1351, 1356, 1359, 1360, 1365, 1365, 1368, 1370, 1371, 1372, 1375, 1377, 1385, 1390, 1391, 1453ms"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "koukun0120@gmail.com",
            "name": "Kazuki Yamada",
            "username": "yamadashy"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "5a2f0655d9ff1f8cb9fab310cd5a1d811232d548",
          "message": "Merge pull request #1982 from yamadashy/fix/scp-host-linear\n\nfix(security): Read scp-like remote hosts in linear time",
          "timestamp": "2026-11-01T15:35:49+09:00",
          "tree_id": "f5b444e76191d2761da6ce4eb39914b197c4ec1f",
          "url": "https://github.com/yamadashy/repomix/commit/5a2f0655d9ff1f8cb9fab310cd5a1d811232d548"
        },
        "date": 1793515067286,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "Repomix Pack (macOS)",
            "value": 636,
            "range": "±39",
            "unit": "ms",
            "extra": "Median of 30 runs\nQ1: 623ms, Q3: 662ms\nAll times: 605, 611, 613, 616, 618, 621, 622, 623, 624, 624, 626, 627, 627, 631, 632, 636, 639, 646, 648, 658, 659, 659, 662, 671, 677, 689, 701, 766, 793, 901ms"
          },
          {
            "name": "Repomix Pack (Linux)",
            "value": 1014,
            "range": "±36",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 1005ms, Q3: 1041ms\nAll times: 991, 994, 1002, 1004, 1004, 1005, 1008, 1010, 1010, 1014, 1014, 1015, 1017, 1023, 1028, 1041, 1086, 1130, 1135, 1141ms"
          },
          {
            "name": "Repomix Pack (Windows)",
            "value": 1030,
            "range": "±19",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 1021ms, Q3: 1040ms\nAll times: 1010, 1012, 1013, 1017, 1019, 1021, 1026, 1026, 1028, 1029, 1030, 1034, 1035, 1036, 1039, 1040, 1045, 1050, 1067, 1087ms"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "koukun0120@gmail.com",
            "name": "Kazuki Yamada",
            "username": "yamadashy"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "cbf77efb194408329b10f966c2e138ffa72b4874",
          "message": "Merge pull request #1983 from yamadashy/chore/coderabbit-incremental\n\nchore(ci): Strengthen CodeRabbit reviews",
          "timestamp": "2026-11-01T15:49:05+09:00",
          "tree_id": "555f42135c4c71346d11e609df0adea6ec14d64b",
          "url": "https://github.com/yamadashy/repomix/commit/cbf77efb194408329b10f966c2e138ffa72b4874"
        },
        "date": 1793515871827,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "Repomix Pack (macOS)",
            "value": 855,
            "range": "±170",
            "unit": "ms",
            "extra": "Median of 30 runs\nQ1: 756ms, Q3: 926ms\nAll times: 701, 718, 721, 721, 732, 746, 751, 756, 768, 773, 820, 829, 831, 845, 848, 855, 861, 876, 883, 885, 902, 903, 926, 969, 1000, 1019, 1032, 1100, 1133, 1175ms"
          },
          {
            "name": "Repomix Pack (Linux)",
            "value": 1022,
            "range": "±16",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 1017ms, Q3: 1033ms\nAll times: 1001, 1002, 1002, 1011, 1016, 1017, 1017, 1018, 1019, 1022, 1022, 1023, 1023, 1028, 1032, 1033, 1034, 1041, 1046, 1101ms"
          },
          {
            "name": "Repomix Pack (Windows)",
            "value": 1368,
            "range": "±31",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 1354ms, Q3: 1385ms\nAll times: 1340, 1341, 1347, 1352, 1353, 1354, 1358, 1360, 1366, 1366, 1368, 1374, 1374, 1382, 1383, 1385, 1385, 1386, 1388, 1435ms"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "koukun0120@gmail.com",
            "name": "Kazuki Yamada",
            "username": "yamadashy"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "55c0faff56fef965f9bafa3daa7674bff728244f",
          "message": "Merge pull request #1980 from yamadashy/fix/remote-subpath-warning\n\nfix(remote): Warn when a remote URL path is ignored",
          "timestamp": "2026-11-01T16:03:04+09:00",
          "tree_id": "e341e5b6f3b72aa288f734b6f6e9372af1f2bcfa",
          "url": "https://github.com/yamadashy/repomix/commit/55c0faff56fef965f9bafa3daa7674bff728244f"
        },
        "date": 1793516716391,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "Repomix Pack (macOS)",
            "value": 615,
            "range": "±27",
            "unit": "ms",
            "extra": "Median of 30 runs\nQ1: 602ms, Q3: 629ms\nAll times: 575, 576, 582, 582, 591, 594, 600, 602, 608, 608, 608, 609, 610, 613, 614, 615, 615, 616, 617, 618, 619, 625, 629, 631, 631, 633, 636, 645, 656, 742ms"
          },
          {
            "name": "Repomix Pack (Linux)",
            "value": 617,
            "range": "±23",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 610ms, Q3: 633ms\nAll times: 595, 598, 599, 608, 608, 610, 613, 613, 614, 614, 617, 619, 620, 622, 624, 633, 639, 643, 645, 654ms"
          },
          {
            "name": "Repomix Pack (Windows)",
            "value": 1006,
            "range": "±24",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 997ms, Q3: 1021ms\nAll times: 987, 989, 990, 990, 995, 997, 998, 1002, 1004, 1005, 1006, 1011, 1015, 1020, 1021, 1021, 1025, 1049, 1060, 5246ms"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "koukun0120@gmail.com",
            "name": "Kazuki Yamada",
            "username": "yamadashy"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "915945cc18c71064d9074fb176b665eeeca63f59",
          "message": "Merge pull request #1984 from yamadashy/fix/remote-subpath-allow-brackets\n\nfix(remote): Keep --include suggestions for paths with () and []",
          "timestamp": "2026-11-01T16:32:03+09:00",
          "tree_id": "5f2e93817f2689952a9680629e099750a006c10a",
          "url": "https://github.com/yamadashy/repomix/commit/915945cc18c71064d9074fb176b665eeeca63f59"
        },
        "date": 1793518404221,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "Repomix Pack (macOS)",
            "value": 691,
            "range": "±105",
            "unit": "ms",
            "extra": "Median of 30 runs\nQ1: 625ms, Q3: 730ms\nAll times: 560, 579, 591, 591, 602, 618, 619, 625, 627, 637, 640, 658, 669, 681, 682, 691, 699, 704, 712, 716, 716, 724, 730, 733, 736, 743, 760, 789, 859, 1167ms"
          },
          {
            "name": "Repomix Pack (Linux)",
            "value": 875,
            "range": "±22",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 861ms, Q3: 883ms\nAll times: 843, 851, 853, 858, 858, 861, 861, 864, 873, 874, 875, 877, 877, 880, 881, 883, 886, 888, 892, 893ms"
          },
          {
            "name": "Repomix Pack (Windows)",
            "value": 1343,
            "range": "±25",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 1324ms, Q3: 1349ms\nAll times: 1312, 1313, 1320, 1321, 1323, 1324, 1332, 1337, 1338, 1342, 1343, 1343, 1344, 1349, 1349, 1349, 1350, 1356, 1357, 1359ms"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "koukun0120@gmail.com",
            "name": "Kazuki Yamada",
            "username": "yamadashy"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "5e4c6bef2f77b7e366f78b0a685fc8fdd9112bfd",
          "message": "Merge pull request #1165 from hztBUAA/fix/ignore-file-with-custom-patterns\n\nfix: respect .ignore file when customPatterns is defined",
          "timestamp": "2026-11-01T20:10:09+09:00",
          "tree_id": "6970f4fc6859d49f36a86c11a97b424173e1558e",
          "url": "https://github.com/yamadashy/repomix/commit/5e4c6bef2f77b7e366f78b0a685fc8fdd9112bfd"
        },
        "date": 1793531518807,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "Repomix Pack (macOS)",
            "value": 860,
            "range": "±73",
            "unit": "ms",
            "extra": "Median of 30 runs\nQ1: 823ms, Q3: 896ms\nAll times: 754, 768, 785, 802, 806, 813, 821, 823, 824, 836, 840, 843, 856, 860, 860, 860, 864, 868, 869, 869, 884, 890, 896, 903, 932, 941, 944, 1021, 1033, 1104ms"
          },
          {
            "name": "Repomix Pack (Linux)",
            "value": 742,
            "range": "±41",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 729ms, Q3: 770ms\nAll times: 715, 718, 723, 726, 727, 729, 731, 734, 735, 742, 742, 744, 745, 745, 746, 770, 828, 835, 844, 845ms"
          },
          {
            "name": "Repomix Pack (Windows)",
            "value": 1358,
            "range": "±25",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 1353ms, Q3: 1378ms\nAll times: 1330, 1331, 1340, 1342, 1346, 1353, 1353, 1354, 1357, 1357, 1358, 1359, 1360, 1371, 1375, 1378, 1378, 1393, 1395, 1404ms"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "koukun0120@gmail.com",
            "name": "Kazuki Yamada",
            "username": "yamadashy"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "77e4ea5bc799d41581a485a40d7a42e21521fa47",
          "message": "Merge pull request #1871 from sxh313/fix/git-info-exclude-depth-semantics\n\nfix(core): Match git depth semantics for .git/info/exclude patterns",
          "timestamp": "2026-11-02T00:20:21+09:00",
          "tree_id": "d064aeb02b42721b723fd56fb495717f70d08ae6",
          "url": "https://github.com/yamadashy/repomix/commit/77e4ea5bc799d41581a485a40d7a42e21521fa47"
        },
        "date": 1793546532428,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "Repomix Pack (macOS)",
            "value": 1029,
            "range": "±155",
            "unit": "ms",
            "extra": "Median of 30 runs\nQ1: 966ms, Q3: 1121ms\nAll times: 875, 900, 905, 910, 912, 949, 958, 966, 967, 979, 980, 983, 992, 1021, 1028, 1029, 1033, 1051, 1071, 1086, 1086, 1102, 1121, 1143, 1145, 1146, 1157, 1204, 1267, 1286ms"
          },
          {
            "name": "Repomix Pack (Linux)",
            "value": 661,
            "range": "±33",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 649ms, Q3: 682ms\nAll times: 633, 636, 641, 642, 643, 649, 649, 651, 657, 658, 661, 663, 665, 673, 677, 682, 689, 701, 711, 804ms"
          },
          {
            "name": "Repomix Pack (Windows)",
            "value": 1274,
            "range": "±36",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 1265ms, Q3: 1301ms\nAll times: 1256, 1258, 1260, 1260, 1262, 1265, 1267, 1267, 1271, 1272, 1274, 1279, 1284, 1285, 1290, 1301, 1302, 1303, 1313, 1337ms"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "koukun0120@gmail.com",
            "name": "Kazuki Yamada",
            "username": "yamadashy"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "fe02ab760f14cc2b22123597cb46b37fc52144e7",
          "message": "Merge pull request #1862 from lorenzozanee/fix/honor-parent-gitignore-for-directory-input\n\ntest(file): Cover parent .gitignore for directory input",
          "timestamp": "2026-11-02T00:33:19+09:00",
          "tree_id": "b8e5efd865beada18a6077ac1b2828de823b3367",
          "url": "https://github.com/yamadashy/repomix/commit/fe02ab760f14cc2b22123597cb46b37fc52144e7"
        },
        "date": 1793547287405,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "Repomix Pack (macOS)",
            "value": 979,
            "range": "±533",
            "unit": "ms",
            "extra": "Median of 30 runs\nQ1: 712ms, Q3: 1245ms\nAll times: 600, 611, 623, 643, 672, 684, 697, 712, 788, 829, 830, 842, 876, 908, 956, 979, 1038, 1076, 1079, 1105, 1163, 1237, 1245, 1247, 1315, 1331, 1352, 1382, 1543, 1933ms"
          },
          {
            "name": "Repomix Pack (Linux)",
            "value": 1029,
            "range": "±48",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 1009ms, Q3: 1057ms\nAll times: 998, 1002, 1003, 1005, 1006, 1009, 1013, 1014, 1015, 1025, 1029, 1032, 1034, 1034, 1035, 1057, 1133, 1158, 1191, 1228ms"
          },
          {
            "name": "Repomix Pack (Windows)",
            "value": 758,
            "range": "±32",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 748ms, Q3: 780ms\nAll times: 722, 730, 731, 732, 746, 748, 750, 755, 757, 758, 758, 761, 767, 769, 779, 780, 790, 806, 817, 824ms"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "koukun0120@gmail.com",
            "name": "Kazuki Yamada",
            "username": "yamadashy"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "e51db234a4a183c3bfd39afe0a73502cf5a29856",
          "message": "Merge pull request #1986 from yamadashy/test/core-metrics-output-di-instead-of-vi-mock\n\ntest(core): Replace vi.mock module mocks with dependency injection in metrics, output and packager tests",
          "timestamp": "2026-11-03T13:27:28+09:00",
          "tree_id": "5d29306bce78cc3a0f1fe13c76248656ccba4edf",
          "url": "https://github.com/yamadashy/repomix/commit/e51db234a4a183c3bfd39afe0a73502cf5a29856"
        },
        "date": 1793680156893,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "Repomix Pack (macOS)",
            "value": 647,
            "range": "±38",
            "unit": "ms",
            "extra": "Median of 30 runs\nQ1: 631ms, Q3: 669ms\nAll times: 604, 611, 612, 618, 619, 625, 625, 631, 632, 632, 634, 635, 636, 640, 642, 647, 647, 650, 656, 658, 662, 664, 669, 682, 687, 703, 708, 726, 732, 743ms"
          },
          {
            "name": "Repomix Pack (Linux)",
            "value": 1004,
            "range": "±29",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 998ms, Q3: 1027ms\nAll times: 985, 987, 987, 989, 994, 998, 999, 999, 1002, 1004, 1004, 1008, 1009, 1010, 1011, 1027, 1122, 1123, 1130, 1148ms"
          },
          {
            "name": "Repomix Pack (Windows)",
            "value": 1026,
            "range": "±41",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 1017ms, Q3: 1058ms\nAll times: 998, 1003, 1008, 1008, 1013, 1017, 1018, 1019, 1024, 1026, 1026, 1027, 1027, 1043, 1049, 1058, 1083, 1150, 1179, 1492ms"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "koukun0120@gmail.com",
            "name": "Kazuki Yamada",
            "username": "yamadashy"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "a234a6a808935a1a505d37fc11f288018dd63649",
          "message": "Merge pull request #1988 from yamadashy/test/mcp-shared-di-instead-of-vi-mock\n\ntest(mcp,shared): Replace vi.mock module mocks with dependency injection",
          "timestamp": "2026-11-03T13:29:10+09:00",
          "tree_id": "89477b6989dd119878b9bbbd8ccc56b33219e7fe",
          "url": "https://github.com/yamadashy/repomix/commit/a234a6a808935a1a505d37fc11f288018dd63649"
        },
        "date": 1793680266361,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "Repomix Pack (macOS)",
            "value": 980,
            "range": "±204",
            "unit": "ms",
            "extra": "Median of 30 runs\nQ1: 890ms, Q3: 1094ms\nAll times: 710, 721, 805, 826, 830, 830, 871, 890, 891, 911, 915, 922, 942, 944, 956, 980, 981, 991, 1013, 1020, 1035, 1067, 1094, 1101, 1133, 1190, 1276, 1339, 1386, 1395ms"
          },
          {
            "name": "Repomix Pack (Linux)",
            "value": 591,
            "range": "±25",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 583ms, Q3: 608ms\nAll times: 568, 577, 578, 580, 582, 583, 584, 584, 586, 590, 591, 592, 593, 600, 607, 608, 608, 623, 654, 660ms"
          },
          {
            "name": "Repomix Pack (Windows)",
            "value": 1367,
            "range": "±21",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 1357ms, Q3: 1378ms\nAll times: 1336, 1342, 1351, 1354, 1356, 1357, 1359, 1362, 1364, 1364, 1367, 1368, 1372, 1373, 1375, 1378, 1382, 1388, 1434, 1459ms"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "koukun0120@gmail.com",
            "name": "Kazuki Yamada",
            "username": "yamadashy"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "6056061d7836078deabc7bef23de6e18077c38ae",
          "message": "Merge pull request #1989 from yamadashy/test/cli-di-instead-of-vi-mock\n\ntest(cli): Replace vi.mock module mocks with dependency injection",
          "timestamp": "2026-11-03T13:40:02+09:00",
          "tree_id": "02b99be1ed3b51bd83821cd3468d9641d42bb3fc",
          "url": "https://github.com/yamadashy/repomix/commit/6056061d7836078deabc7bef23de6e18077c38ae"
        },
        "date": 1793680896847,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "Repomix Pack (macOS)",
            "value": 633,
            "range": "±65",
            "unit": "ms",
            "extra": "Median of 30 runs\nQ1: 604ms, Q3: 669ms\nAll times: 587, 588, 593, 593, 595, 598, 600, 604, 608, 610, 614, 617, 619, 631, 631, 633, 634, 642, 643, 654, 656, 661, 669, 672, 678, 679, 708, 721, 727, 805ms"
          },
          {
            "name": "Repomix Pack (Linux)",
            "value": 614,
            "range": "±10",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 609ms, Q3: 619ms\nAll times: 599, 603, 603, 603, 607, 609, 611, 611, 612, 614, 614, 615, 618, 619, 619, 619, 621, 623, 633, 634ms"
          },
          {
            "name": "Repomix Pack (Windows)",
            "value": 804,
            "range": "±20",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 796ms, Q3: 816ms\nAll times: 760, 761, 768, 774, 775, 796, 796, 799, 801, 803, 804, 810, 811, 812, 816, 816, 835, 837, 856, 857ms"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "koukun0120@gmail.com",
            "name": "Kazuki Yamada",
            "username": "yamadashy"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "2d559b72309b3eea5149d0cd15a41840a43959b2",
          "message": "Merge pull request #1990 from yamadashy/test/unify-silence-logger\n\ntest: Remove the remaining vi.mock calls and share one logger double",
          "timestamp": "2026-11-03T16:11:15+09:00",
          "tree_id": "2aac1fe96f6e94742f9cbfc1007e8cb909e8c6d9",
          "url": "https://github.com/yamadashy/repomix/commit/2d559b72309b3eea5149d0cd15a41840a43959b2"
        },
        "date": 1793689961548,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "Repomix Pack (macOS)",
            "value": 651,
            "range": "±102",
            "unit": "ms",
            "extra": "Median of 30 runs\nQ1: 594ms, Q3: 696ms\nAll times: 580, 581, 583, 584, 584, 592, 593, 594, 599, 605, 622, 627, 640, 651, 651, 651, 658, 659, 660, 662, 674, 695, 696, 698, 703, 730, 774, 776, 879, 880ms"
          },
          {
            "name": "Repomix Pack (Linux)",
            "value": 849,
            "range": "±11",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 845ms, Q3: 856ms\nAll times: 838, 842, 843, 843, 844, 845, 847, 847, 848, 848, 849, 851, 853, 854, 855, 856, 864, 866, 869, 910ms"
          },
          {
            "name": "Repomix Pack (Windows)",
            "value": 1292,
            "range": "±45",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 1282ms, Q3: 1327ms\nAll times: 1252, 1265, 1281, 1282, 1282, 1282, 1283, 1284, 1285, 1290, 1292, 1293, 1298, 1298, 1303, 1327, 1332, 1419, 1447, 1496ms"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "koukun0120@gmail.com",
            "name": "Kazuki Yamada",
            "username": "yamadashy"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "37ecf50a2d1891f11c3ae19a5b3f884e0b7451e4",
          "message": "Merge pull request #1991 from yamadashy/test/forbid-module-mocks\n\ntest: Drop the last vi.resetModules and document the no-module-mock rule",
          "timestamp": "2026-11-03T17:08:56+09:00",
          "tree_id": "459fa13aa04b721308cc92f66681d0f184aa3ca9",
          "url": "https://github.com/yamadashy/repomix/commit/37ecf50a2d1891f11c3ae19a5b3f884e0b7451e4"
        },
        "date": 1793693434399,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "Repomix Pack (macOS)",
            "value": 929,
            "range": "±234",
            "unit": "ms",
            "extra": "Median of 30 runs\nQ1: 839ms, Q3: 1073ms\nAll times: 739, 745, 780, 787, 817, 818, 830, 839, 856, 863, 867, 875, 911, 915, 920, 929, 941, 947, 962, 974, 981, 1017, 1073, 1098, 1136, 1143, 1172, 1190, 1224, 1275ms"
          },
          {
            "name": "Repomix Pack (Linux)",
            "value": 605,
            "range": "±21",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 593ms, Q3: 614ms\nAll times: 585, 585, 589, 589, 592, 593, 597, 599, 602, 604, 605, 606, 606, 608, 612, 614, 616, 622, 623, 631ms"
          },
          {
            "name": "Repomix Pack (Windows)",
            "value": 1356,
            "range": "±38",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 1343ms, Q3: 1381ms\nAll times: 1322, 1324, 1332, 1338, 1342, 1343, 1344, 1348, 1352, 1352, 1356, 1357, 1361, 1366, 1377, 1381, 1385, 1388, 1388, 1409ms"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "koukun0120@gmail.com",
            "name": "Kazuki Yamada",
            "username": "yamadashy"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "fe38d506f1fee94d0b4a580b3447a9e674b44a17",
          "message": "Merge pull request #1992 from yamadashy/test/injectable-time-env\n\ntest: Inject time and environment instead of faking timers and stubbing env",
          "timestamp": "2026-11-03T18:52:48+09:00",
          "tree_id": "2b73da8d5a8dc4e793c4026cc050cfd8d12357d8",
          "url": "https://github.com/yamadashy/repomix/commit/fe38d506f1fee94d0b4a580b3447a9e674b44a17"
        },
        "date": 1793699681907,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "Repomix Pack (macOS)",
            "value": 1014,
            "range": "±125",
            "unit": "ms",
            "extra": "Median of 30 runs\nQ1: 945ms, Q3: 1070ms\nAll times: 854, 878, 890, 909, 916, 927, 932, 945, 954, 966, 969, 976, 997, 999, 1012, 1014, 1023, 1030, 1041, 1050, 1053, 1056, 1070, 1079, 1099, 1102, 1110, 1119, 1164, 1268ms"
          },
          {
            "name": "Repomix Pack (Linux)",
            "value": 873,
            "range": "±26",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 868ms, Q3: 894ms\nAll times: 863, 864, 865, 867, 867, 868, 869, 870, 871, 871, 873, 877, 877, 886, 892, 894, 897, 900, 902, 953ms"
          },
          {
            "name": "Repomix Pack (Windows)",
            "value": 1284,
            "range": "±21",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 1275ms, Q3: 1296ms\nAll times: 1263, 1267, 1270, 1270, 1272, 1275, 1278, 1279, 1282, 1284, 1284, 1288, 1292, 1295, 1296, 1296, 1298, 1302, 1335, 1360ms"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "koukun0120@gmail.com",
            "name": "Kazuki Yamada",
            "username": "yamadashy"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "2a522fc76ae8c4323fdc20faab8589a728d31785",
          "message": "Merge pull request #1993 from yamadashy/test/typed-doubles\n\ntest: Type test doubles and share them instead of vi.mocked",
          "timestamp": "2026-11-03T19:08:34+09:00",
          "tree_id": "6c0a8a7fbb884cad6a9659eee163395c745c63f3",
          "url": "https://github.com/yamadashy/repomix/commit/2a522fc76ae8c4323fdc20faab8589a728d31785"
        },
        "date": 1793700602824,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "Repomix Pack (macOS)",
            "value": 1029,
            "range": "±96",
            "unit": "ms",
            "extra": "Median of 30 runs\nQ1: 973ms, Q3: 1069ms\nAll times: 889, 931, 935, 936, 950, 967, 971, 973, 976, 980, 1007, 1009, 1012, 1019, 1029, 1029, 1039, 1044, 1059, 1060, 1061, 1062, 1069, 1070, 1108, 1117, 1131, 1146, 1214, 1222ms"
          },
          {
            "name": "Repomix Pack (Linux)",
            "value": 728,
            "range": "±12",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 722ms, Q3: 734ms\nAll times: 711, 712, 717, 718, 719, 722, 723, 724, 725, 727, 728, 729, 729, 731, 734, 734, 734, 737, 738, 746ms"
          },
          {
            "name": "Repomix Pack (Windows)",
            "value": 1272,
            "range": "±27",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 1250ms, Q3: 1277ms\nAll times: 1218, 1230, 1235, 1243, 1245, 1250, 1254, 1258, 1263, 1272, 1272, 1274, 1275, 1275, 1276, 1277, 1281, 1294, 1303, 1310ms"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "koukun0120@gmail.com",
            "name": "Kazuki Yamada",
            "username": "yamadashy"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "d8717046df48707204f227b4c2ee3613887be6ee",
          "message": "Merge pull request #1994 from yamadashy/test/coverage-gaps\n\ntest(coverage): Raise coverage for CLI actions, packager, skill and archive paths",
          "timestamp": "2026-11-03T20:45:44+09:00",
          "tree_id": "b5291e615204adf76b56fd6beca5fd9a064debca",
          "url": "https://github.com/yamadashy/repomix/commit/d8717046df48707204f227b4c2ee3613887be6ee"
        },
        "date": 1793706422831,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "Repomix Pack (macOS)",
            "value": 873,
            "range": "±355",
            "unit": "ms",
            "extra": "Median of 30 runs\nQ1: 714ms, Q3: 1069ms\nAll times: 651, 660, 671, 675, 691, 694, 695, 714, 727, 731, 742, 802, 803, 844, 862, 873, 881, 995, 1008, 1018, 1021, 1064, 1069, 1079, 1086, 1114, 1127, 1145, 1165, 1170ms"
          },
          {
            "name": "Repomix Pack (Linux)",
            "value": 1038,
            "range": "±27",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 1029ms, Q3: 1056ms\nAll times: 1017, 1018, 1023, 1023, 1025, 1029, 1030, 1031, 1032, 1034, 1038, 1042, 1050, 1051, 1055, 1056, 1062, 1077, 1100, 1180ms"
          },
          {
            "name": "Repomix Pack (Windows)",
            "value": 837,
            "range": "±26",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 829ms, Q3: 855ms\nAll times: 814, 818, 821, 821, 825, 829, 832, 833, 834, 837, 837, 839, 845, 848, 853, 855, 861, 867, 876, 908ms"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "koukun0120@gmail.com",
            "name": "Kazuki Yamada",
            "username": "yamadashy"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "29624be82c06ad3d4314e1f2ff0e54e1ea68fffd",
          "message": "Merge pull request #1995 from yamadashy/fix/skill-manifest-parsing\n\nfix(skill): Parse Kotlin DSL and standard pyproject dependencies, reject empty --skill-output",
          "timestamp": "2026-11-04T23:41:44+09:00",
          "tree_id": "50c70a749b2ba852ff84b35e3716a1a24cf01048",
          "url": "https://github.com/yamadashy/repomix/commit/29624be82c06ad3d4314e1f2ff0e54e1ea68fffd"
        },
        "date": 1793803395464,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "Repomix Pack (macOS)",
            "value": 687,
            "range": "±98",
            "unit": "ms",
            "extra": "Median of 30 runs\nQ1: 667ms, Q3: 765ms\nAll times: 591, 610, 617, 619, 625, 625, 641, 667, 667, 667, 667, 669, 672, 674, 685, 687, 696, 715, 734, 741, 751, 752, 765, 775, 779, 800, 805, 809, 821, 995ms"
          },
          {
            "name": "Repomix Pack (Linux)",
            "value": 636,
            "range": "±22",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 632ms, Q3: 654ms\nAll times: 615, 621, 623, 627, 632, 632, 633, 633, 634, 634, 636, 637, 643, 644, 651, 654, 657, 658, 661, 673ms"
          },
          {
            "name": "Repomix Pack (Windows)",
            "value": 1377,
            "range": "±15",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 1372ms, Q3: 1387ms\nAll times: 1349, 1350, 1353, 1357, 1365, 1372, 1372, 1372, 1373, 1377, 1377, 1378, 1379, 1380, 1386, 1387, 1388, 1388, 1411, 1412ms"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "koukun0120@gmail.com",
            "name": "Kazuki Yamada",
            "username": "yamadashy"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "d9a524a3545e0b2a2e283e3dc88c2179b1afb9cc",
          "message": "Merge pull request #1997 from yamadashy/test/shared-temp-dir\n\ntest(testing): Add shared temp-dir helper and dedupe test config factories",
          "timestamp": "2026-11-05T09:59:42+09:00",
          "tree_id": "5a0059725080d53f820d2c350717537505b43f35",
          "url": "https://github.com/yamadashy/repomix/commit/d9a524a3545e0b2a2e283e3dc88c2179b1afb9cc"
        },
        "date": 1793840491296,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "Repomix Pack (macOS)",
            "value": 866,
            "range": "±93",
            "unit": "ms",
            "extra": "Median of 30 runs\nQ1: 814ms, Q3: 907ms\nAll times: 684, 730, 760, 774, 792, 795, 813, 814, 822, 829, 829, 834, 837, 854, 865, 866, 882, 893, 900, 900, 903, 907, 907, 911, 945, 952, 966, 977, 985, 1166ms"
          },
          {
            "name": "Repomix Pack (Linux)",
            "value": 1046,
            "range": "±27",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 1030ms, Q3: 1057ms\nAll times: 1008, 1009, 1017, 1020, 1026, 1030, 1040, 1041, 1043, 1046, 1046, 1048, 1051, 1051, 1052, 1057, 1058, 1062, 1069, 1083ms"
          },
          {
            "name": "Repomix Pack (Windows)",
            "value": 758,
            "range": "±37",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 743ms, Q3: 780ms\nAll times: 734, 738, 738, 738, 740, 743, 747, 749, 751, 754, 758, 761, 761, 767, 779, 780, 784, 790, 863, 878ms"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "koukun0120@gmail.com",
            "name": "Kazuki Yamada",
            "username": "yamadashy"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "41f052b87fb80e07a90bcc974d3d2817bb8e4085",
          "message": "Merge pull request #1998 from yamadashy/test/treesitter-golden\n\ntest(core): Move tree-sitter parseFile tests to golden fixture files",
          "timestamp": "2026-11-05T10:07:58+09:00",
          "tree_id": "c308491d2170d2096222ca2be9d82fec11872b46",
          "url": "https://github.com/yamadashy/repomix/commit/41f052b87fb80e07a90bcc974d3d2817bb8e4085"
        },
        "date": 1793840963951,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "Repomix Pack (macOS)",
            "value": 956,
            "range": "±140",
            "unit": "ms",
            "extra": "Median of 30 runs\nQ1: 889ms, Q3: 1029ms\nAll times: 790, 821, 841, 853, 853, 885, 886, 889, 898, 902, 916, 935, 937, 946, 956, 956, 958, 978, 992, 1012, 1015, 1024, 1029, 1030, 1038, 1079, 1090, 1121, 1146, 1216ms"
          },
          {
            "name": "Repomix Pack (Linux)",
            "value": 982,
            "range": "±52",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 968ms, Q3: 1020ms\nAll times: 961, 964, 967, 967, 968, 968, 974, 976, 976, 981, 982, 1000, 1007, 1010, 1011, 1020, 1068, 1091, 1111, 1119ms"
          },
          {
            "name": "Repomix Pack (Windows)",
            "value": 817,
            "range": "±30",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 799ms, Q3: 829ms\nAll times: 786, 789, 792, 798, 798, 799, 803, 805, 813, 814, 817, 817, 818, 818, 819, 829, 834, 837, 857, 863ms"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "koukun0120@gmail.com",
            "name": "Kazuki Yamada",
            "username": "yamadashy"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "8c7165c3173de130c302f9345c8c371e2691b418",
          "message": "Merge pull request #2003 from yamadashy/fix/treesitter-compress\n\nfix(core): Fix --compress output bugs surfaced by golden fixtures",
          "timestamp": "2026-11-07T11:59:55+09:00",
          "tree_id": "02f4ce7280e4f3cbbc93c2795c5efcdda0609505",
          "url": "https://github.com/yamadashy/repomix/commit/8c7165c3173de130c302f9345c8c371e2691b418"
        },
        "date": 1794020485293,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "Repomix Pack (macOS)",
            "value": 604,
            "range": "±60",
            "unit": "ms",
            "extra": "Median of 30 runs\nQ1: 575ms, Q3: 635ms\nAll times: 562, 564, 566, 568, 570, 570, 572, 575, 581, 583, 593, 595, 596, 601, 601, 604, 605, 610, 611, 615, 616, 634, 635, 641, 643, 650, 656, 672, 715, 751ms"
          },
          {
            "name": "Repomix Pack (Linux)",
            "value": 620,
            "range": "±27",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 604ms, Q3: 631ms\nAll times: 588, 595, 598, 599, 599, 604, 605, 607, 609, 613, 620, 620, 621, 622, 630, 631, 634, 655, 659, 699ms"
          },
          {
            "name": "Repomix Pack (Windows)",
            "value": 1169,
            "range": "±97",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 1115ms, Q3: 1212ms\nAll times: 1098, 1102, 1104, 1112, 1113, 1115, 1119, 1129, 1157, 1159, 1169, 1177, 1181, 1189, 1197, 1212, 1217, 1254, 1464, 1490ms"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "koukun0120@gmail.com",
            "name": "Kazuki Yamada",
            "username": "yamadashy"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "de9d9d7f6f00417ad82833a13f4898d1176b6f84",
          "message": "Merge pull request #2004 from yamadashy/test/mock-hygiene\n\ntest: Centralise mock cleanup in Vitest config and tighten weak assertions",
          "timestamp": "2026-11-07T15:56:36+09:00",
          "tree_id": "12ab9cf05ec24a88c49be7e7529fd97b5fcdb4a4",
          "url": "https://github.com/yamadashy/repomix/commit/de9d9d7f6f00417ad82833a13f4898d1176b6f84"
        },
        "date": 1794034706723,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "Repomix Pack (macOS)",
            "value": 963,
            "range": "±175",
            "unit": "ms",
            "extra": "Median of 30 runs\nQ1: 921ms, Q3: 1096ms\nAll times: 647, 799, 835, 871, 900, 906, 908, 921, 933, 945, 955, 955, 955, 958, 958, 963, 982, 997, 1036, 1050, 1053, 1061, 1096, 1097, 1119, 1128, 1175, 1177, 1210, 1539ms"
          },
          {
            "name": "Repomix Pack (Linux)",
            "value": 656,
            "range": "±33",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 634ms, Q3: 667ms\nAll times: 621, 624, 625, 631, 633, 634, 635, 638, 638, 649, 656, 659, 662, 663, 665, 667, 670, 674, 679, 683ms"
          },
          {
            "name": "Repomix Pack (Windows)",
            "value": 820,
            "range": "±19",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 815ms, Q3: 834ms\nAll times: 788, 801, 802, 813, 813, 815, 816, 816, 817, 820, 820, 822, 829, 832, 833, 834, 854, 888, 922, 954ms"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "koukun0120@gmail.com",
            "name": "Kazuki Yamada",
            "username": "yamadashy"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "dd664d68a3523ec7b06ae1dcb5d7a3c45caa75ce",
          "message": "Merge pull request #2013 from yamadashy/test/output-diffs-isolation\n\ntest(core): Isolate config and deps per test in outputGenerateDiffs",
          "timestamp": "2026-11-07T16:25:38+09:00",
          "tree_id": "087dec68731f69c1ed53d805fd5c53fec2540917",
          "url": "https://github.com/yamadashy/repomix/commit/dd664d68a3523ec7b06ae1dcb5d7a3c45caa75ce"
        },
        "date": 1794036473793,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "Repomix Pack (macOS)",
            "value": 781,
            "range": "±219",
            "unit": "ms",
            "extra": "Median of 30 runs\nQ1: 682ms, Q3: 901ms\nAll times: 616, 622, 642, 642, 646, 657, 657, 682, 695, 695, 708, 742, 744, 772, 775, 781, 795, 836, 847, 851, 881, 895, 901, 911, 926, 1004, 1027, 1042, 1199, 1199ms"
          },
          {
            "name": "Repomix Pack (Linux)",
            "value": 985,
            "range": "±17",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 979ms, Q3: 996ms\nAll times: 956, 971, 974, 974, 976, 979, 980, 982, 984, 985, 985, 986, 991, 992, 992, 996, 998, 1001, 1006, 1029ms"
          },
          {
            "name": "Repomix Pack (Windows)",
            "value": 754,
            "range": "±35",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 748ms, Q3: 783ms\nAll times: 736, 742, 743, 745, 748, 748, 749, 751, 752, 753, 754, 754, 755, 765, 770, 783, 784, 824, 854, 855ms"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "koukun0120@gmail.com",
            "name": "Kazuki Yamada",
            "username": "yamadashy"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "4ce5e8d69768a6d7d1fe99d988fb47f697b90816",
          "message": "Merge pull request #2008 from yamadashy/renovate/github-actions-non-major-dependencies\n\nchore(deps): update anthropics/claude-code-action action to v1.0.266",
          "timestamp": "2026-11-07T16:27:59+09:00",
          "tree_id": "e2045d88aa9c8fd36c72da8c9a4ee815cc9149f2",
          "url": "https://github.com/yamadashy/repomix/commit/4ce5e8d69768a6d7d1fe99d988fb47f697b90816"
        },
        "date": 1794036619990,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "Repomix Pack (macOS)",
            "value": 517,
            "range": "±21",
            "unit": "ms",
            "extra": "Median of 30 runs\nQ1: 506ms, Q3: 527ms\nAll times: 500, 501, 502, 502, 503, 503, 506, 506, 506, 508, 511, 512, 514, 516, 516, 517, 517, 518, 519, 521, 522, 523, 527, 530, 532, 539, 547, 565, 571, 574ms"
          },
          {
            "name": "Repomix Pack (Linux)",
            "value": 772,
            "range": "±25",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 762ms, Q3: 787ms\nAll times: 744, 751, 753, 753, 760, 762, 763, 765, 766, 768, 772, 776, 778, 785, 785, 787, 847, 876, 884, 889ms"
          },
          {
            "name": "Repomix Pack (Windows)",
            "value": 1045,
            "range": "±11",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 1039ms, Q3: 1050ms\nAll times: 1029, 1033, 1033, 1034, 1037, 1039, 1041, 1042, 1042, 1043, 1045, 1045, 1045, 1047, 1049, 1050, 1050, 1057, 1072, 1115ms"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "koukun0120@gmail.com",
            "name": "Kazuki Yamada",
            "username": "yamadashy"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "70b2375e5e270b03c601aa42843c4bab2c5396c8",
          "message": "Merge pull request #2010 from yamadashy/renovate/scripts-non-major-dependencies\n\nchore(deps): update dependency @types/node to ^26.6.6",
          "timestamp": "2026-11-07T16:28:10+09:00",
          "tree_id": "ab6be452148b9a17a4dc79defc0c6f47462a61cc",
          "url": "https://github.com/yamadashy/repomix/commit/70b2375e5e270b03c601aa42843c4bab2c5396c8"
        },
        "date": 1794036719932,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "Repomix Pack (macOS)",
            "value": 963,
            "range": "±186",
            "unit": "ms",
            "extra": "Median of 30 runs\nQ1: 852ms, Q3: 1038ms\nAll times: 784, 809, 824, 830, 830, 843, 847, 852, 862, 877, 906, 928, 930, 959, 961, 963, 966, 979, 1012, 1022, 1025, 1033, 1038, 1052, 1068, 1104, 1143, 1336, 1454, 1460ms"
          },
          {
            "name": "Repomix Pack (Linux)",
            "value": 984,
            "range": "±34",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 976ms, Q3: 1010ms\nAll times: 958, 965, 966, 971, 976, 976, 976, 977, 978, 979, 984, 986, 988, 989, 991, 1010, 1034, 1078, 1103, 1153ms"
          },
          {
            "name": "Repomix Pack (Windows)",
            "value": 1426,
            "range": "±25",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 1412ms, Q3: 1437ms\nAll times: 1380, 1396, 1400, 1406, 1410, 1412, 1415, 1415, 1416, 1423, 1426, 1426, 1427, 1430, 1431, 1437, 1440, 1442, 1442, 1456ms"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "koukun0120@gmail.com",
            "name": "Kazuki Yamada",
            "username": "yamadashy"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "1c9fe1951e3efe1943bccbfa300b98511dfb15cf",
          "message": "Merge pull request #2014 from yamadashy/refactor/src-cleanups\n\nrefactor: Small src cleanups (multi-root skill tree, path and error helpers, MCP option typing)",
          "timestamp": "2026-11-07T16:45:25+09:00",
          "tree_id": "33370186c5cd8a06e816c78855c4066c70484394",
          "url": "https://github.com/yamadashy/repomix/commit/1c9fe1951e3efe1943bccbfa300b98511dfb15cf"
        },
        "date": 1794037669818,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "Repomix Pack (macOS)",
            "value": 1296,
            "range": "±137",
            "unit": "ms",
            "extra": "Median of 30 runs\nQ1: 1246ms, Q3: 1383ms\nAll times: 1011, 1140, 1159, 1184, 1191, 1193, 1232, 1246, 1255, 1259, 1262, 1265, 1275, 1281, 1285, 1296, 1312, 1324, 1328, 1331, 1334, 1335, 1383, 1395, 1408, 1437, 1470, 1522, 1550, 1854ms"
          },
          {
            "name": "Repomix Pack (Linux)",
            "value": 852,
            "range": "±13",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 847ms, Q3: 860ms\nAll times: 834, 835, 837, 838, 847, 847, 850, 850, 850, 851, 852, 853, 855, 857, 858, 860, 860, 861, 865, 882ms"
          },
          {
            "name": "Repomix Pack (Windows)",
            "value": 1311,
            "range": "±31",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 1296ms, Q3: 1327ms\nAll times: 1277, 1280, 1293, 1294, 1294, 1296, 1296, 1304, 1304, 1308, 1311, 1313, 1314, 1320, 1326, 1327, 1330, 1334, 1339, 1342ms"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "koukun0120@gmail.com",
            "name": "Kazuki Yamada",
            "username": "yamadashy"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "f7a53ce539acd799cab188f25a041b596b481e38",
          "message": "Merge pull request #2015 from yamadashy/test/fileread-jschardet-fixture\n\ntest(core): Keep the decode-error fixture detectable as UTF-8 with jschardet 4.1",
          "timestamp": "2026-11-07T16:59:08+09:00",
          "tree_id": "8e20d8bb16f7eff433e1b7efaa192032e9d12505",
          "url": "https://github.com/yamadashy/repomix/commit/f7a53ce539acd799cab188f25a041b596b481e38"
        },
        "date": 1794038432090,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "Repomix Pack (macOS)",
            "value": 573,
            "range": "±70",
            "unit": "ms",
            "extra": "Median of 30 runs\nQ1: 558ms, Q3: 628ms\nAll times: 543, 547, 547, 552, 553, 555, 557, 558, 559, 560, 563, 565, 565, 567, 569, 573, 574, 577, 582, 617, 624, 627, 628, 638, 642, 644, 645, 647, 680, 760ms"
          },
          {
            "name": "Repomix Pack (Linux)",
            "value": 1001,
            "range": "±24",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 995ms, Q3: 1019ms\nAll times: 965, 973, 982, 986, 987, 995, 997, 998, 998, 999, 1001, 1007, 1008, 1012, 1017, 1019, 1022, 1026, 1052, 1064ms"
          },
          {
            "name": "Repomix Pack (Windows)",
            "value": 1321,
            "range": "±30",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 1309ms, Q3: 1339ms\nAll times: 1280, 1282, 1302, 1302, 1304, 1309, 1312, 1312, 1314, 1319, 1321, 1323, 1328, 1329, 1338, 1339, 1345, 1368, 1371, 1379ms"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "koukun0120@gmail.com",
            "name": "Kazuki Yamada",
            "username": "yamadashy"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "5becbb59429aa9d570ae7b7af710e98871721fca",
          "message": "Merge pull request #2011 from yamadashy/renovate/root-non-major-dependencies\n\nfix(deps): update root non-major dependencies",
          "timestamp": "2026-11-07T17:32:14+09:00",
          "tree_id": "043a086fd7b5ab57d32f41d62234d6a0eb55b348",
          "url": "https://github.com/yamadashy/repomix/commit/5becbb59429aa9d570ae7b7af710e98871721fca"
        },
        "date": 1794040474468,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "Repomix Pack (macOS)",
            "value": 1118,
            "range": "±183",
            "unit": "ms",
            "extra": "Median of 30 runs\nQ1: 1042ms, Q3: 1225ms\nAll times: 848, 871, 916, 963, 982, 1029, 1041, 1042, 1057, 1078, 1092, 1094, 1099, 1100, 1105, 1118, 1123, 1144, 1174, 1202, 1206, 1222, 1225, 1228, 1242, 1314, 1356, 1363, 1378, 1430ms"
          },
          {
            "name": "Repomix Pack (Linux)",
            "value": 691,
            "range": "±73",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 666ms, Q3: 739ms\nAll times: 654, 655, 660, 662, 665, 666, 672, 678, 680, 686, 691, 693, 717, 718, 736, 739, 741, 754, 787, 823ms"
          },
          {
            "name": "Repomix Pack (Windows)",
            "value": 1425,
            "range": "±22",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 1411ms, Q3: 1433ms\nAll times: 1396, 1398, 1400, 1409, 1409, 1411, 1413, 1413, 1416, 1424, 1425, 1428, 1429, 1429, 1433, 1433, 1439, 1440, 1447, 1463ms"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "koukun0120@gmail.com",
            "name": "Kazuki Yamada",
            "username": "yamadashy"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "20cc7837e9a72e646c7dbfeeb20dbf7b6f5ea12d",
          "message": "Merge pull request #2016 from yamadashy/chore/release-1.19.0\n\nchore(release): Bump version to 1.19.0",
          "timestamp": "2026-11-08T11:59:59+09:00",
          "tree_id": "57b5f41ecd3b944a456f35186c4fcd85bfa2b29a",
          "url": "https://github.com/yamadashy/repomix/commit/20cc7837e9a72e646c7dbfeeb20dbf7b6f5ea12d"
        },
        "date": 1794106888080,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "Repomix Pack (macOS)",
            "value": 796,
            "range": "±119",
            "unit": "ms",
            "extra": "Median of 30 runs\nQ1: 719ms, Q3: 838ms\nAll times: 599, 675, 680, 685, 707, 708, 718, 719, 723, 732, 746, 751, 753, 760, 773, 796, 805, 829, 831, 835, 835, 837, 838, 843, 847, 848, 856, 944, 972, 975ms"
          },
          {
            "name": "Repomix Pack (Linux)",
            "value": 1000,
            "range": "±21",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 990ms, Q3: 1011ms\nAll times: 966, 975, 980, 985, 987, 990, 991, 996, 997, 999, 1000, 1000, 1001, 1002, 1008, 1011, 1014, 1015, 1021, 1103ms"
          },
          {
            "name": "Repomix Pack (Windows)",
            "value": 1418,
            "range": "±21",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 1406ms, Q3: 1427ms\nAll times: 1375, 1389, 1396, 1400, 1405, 1406, 1407, 1410, 1412, 1417, 1418, 1424, 1424, 1424, 1427, 1427, 1428, 1435, 1440, 1455ms"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "koukun0120@gmail.com",
            "name": "Kazuki Yamada",
            "username": "yamadashy"
          },
          "committer": {
            "email": "koukun0120@gmail.com",
            "name": "Kazuki Yamada",
            "username": "yamadashy"
          },
          "distinct": true,
          "id": "4e44d26b9ef4f818676c1a44acb3ac5079ea05fe",
          "message": "docs(release): Add v1.19.0 release notes\n\nCo-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>",
          "timestamp": "2026-11-08T12:02:08+09:00",
          "tree_id": "05e2e4ed6cc47b7df0a74c04c5d0b4e9b50f837f",
          "url": "https://github.com/yamadashy/repomix/commit/4e44d26b9ef4f818676c1a44acb3ac5079ea05fe"
        },
        "date": 1794107019602,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "Repomix Pack (macOS)",
            "value": 774,
            "range": "±168",
            "unit": "ms",
            "extra": "Median of 30 runs\nQ1: 696ms, Q3: 864ms\nAll times: 659, 662, 668, 669, 672, 677, 684, 696, 696, 711, 727, 749, 761, 765, 768, 774, 777, 802, 805, 812, 829, 835, 864, 866, 875, 890, 922, 922, 958, 1184ms"
          },
          {
            "name": "Repomix Pack (Linux)",
            "value": 554,
            "range": "±53",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 547ms, Q3: 600ms\nAll times: 533, 540, 542, 546, 547, 547, 547, 549, 549, 550, 554, 555, 560, 563, 575, 600, 610, 613, 623, 625ms"
          },
          {
            "name": "Repomix Pack (Windows)",
            "value": 1464,
            "range": "±26",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 1453ms, Q3: 1479ms\nAll times: 1427, 1440, 1441, 1445, 1447, 1453, 1455, 1456, 1456, 1460, 1464, 1467, 1469, 1472, 1475, 1479, 1481, 1484, 1492, 1516ms"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "koukun0120@gmail.com",
            "name": "Kazuki Yamada",
            "username": "yamadashy"
          },
          "committer": {
            "email": "koukun0120@gmail.com",
            "name": "Kazuki Yamada",
            "username": "yamadashy"
          },
          "distinct": true,
          "id": "53fabcda928278a2c98a4f2460e2c03de0df081e",
          "message": "docs(release): Note the smaller dependency tree in v1.19.0\n\nCo-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>",
          "timestamp": "2026-11-08T12:08:37+09:00",
          "tree_id": "f2db104ca205a256d25cb382d146541a1380728e",
          "url": "https://github.com/yamadashy/repomix/commit/53fabcda928278a2c98a4f2460e2c03de0df081e"
        },
        "date": 1794107407449,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "Repomix Pack (macOS)",
            "value": 733,
            "range": "±246",
            "unit": "ms",
            "extra": "Median of 30 runs\nQ1: 658ms, Q3: 904ms\nAll times: 617, 619, 620, 624, 629, 637, 640, 658, 661, 668, 686, 694, 701, 721, 730, 733, 740, 767, 782, 799, 816, 873, 904, 924, 940, 954, 999, 1007, 1011, 1167ms"
          },
          {
            "name": "Repomix Pack (Linux)",
            "value": 603,
            "range": "±40",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 584ms, Q3: 624ms\nAll times: 565, 572, 580, 581, 581, 584, 587, 590, 592, 599, 603, 603, 604, 606, 616, 624, 651, 673, 685, 726ms"
          },
          {
            "name": "Repomix Pack (Windows)",
            "value": 1445,
            "range": "±40",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 1425ms, Q3: 1465ms\nAll times: 1401, 1402, 1411, 1417, 1420, 1425, 1425, 1432, 1436, 1436, 1445, 1448, 1449, 1453, 1455, 1465, 1471, 1471, 1472, 1488ms"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "koukun0120@gmail.com",
            "name": "Kazuki Yamada",
            "username": "yamadashy"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "758c3d716907abff2b902aff0447c347e455a2da",
          "message": "Merge pull request #1974 from yamadashy/renovate/major-root-major-dependencies\n\nfix(deps): update dependency chokidar to v6",
          "timestamp": "2026-11-08T17:54:08+09:00",
          "tree_id": "dc584d8850f51d1624b0a436491d1808e1c8e5e1",
          "url": "https://github.com/yamadashy/repomix/commit/758c3d716907abff2b902aff0447c347e455a2da"
        },
        "date": 1794128184761,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "Repomix Pack (macOS)",
            "value": 1087,
            "range": "±198",
            "unit": "ms",
            "extra": "Median of 30 runs\nQ1: 985ms, Q3: 1183ms\nAll times: 787, 820, 833, 897, 938, 949, 953, 985, 1005, 1011, 1016, 1027, 1071, 1076, 1080, 1087, 1091, 1095, 1102, 1117, 1150, 1164, 1183, 1205, 1257, 1273, 1274, 1279, 1288, 1290ms"
          },
          {
            "name": "Repomix Pack (Linux)",
            "value": 596,
            "range": "±43",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 588ms, Q3: 631ms\nAll times: 574, 575, 579, 580, 586, 588, 588, 589, 591, 591, 596, 601, 613, 618, 619, 631, 637, 637, 644, 651ms"
          },
          {
            "name": "Repomix Pack (Windows)",
            "value": 1339,
            "range": "±37",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 1320ms, Q3: 1357ms\nAll times: 1312, 1317, 1318, 1320, 1320, 1320, 1331, 1331, 1337, 1338, 1339, 1343, 1346, 1346, 1348, 1357, 1359, 1362, 1366, 1371ms"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "koukun0120@gmail.com",
            "name": "Kazuki Yamada",
            "username": "yamadashy"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "d592c0ab05209dc024274217419c68ada59eea4c",
          "message": "Merge pull request #2031 from yamadashy/renovate/github-actions-non-major-dependencies\n\nchore(deps): update github-actions non-major dependencies",
          "timestamp": "2026-11-14T13:22:12+09:00",
          "tree_id": "72caaed704d8e85ec59514a78351a82d1507aaa4",
          "url": "https://github.com/yamadashy/repomix/commit/d592c0ab05209dc024274217419c68ada59eea4c"
        },
        "date": 1794630220515,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "Repomix Pack (macOS)",
            "value": 851,
            "range": "±405",
            "unit": "ms",
            "extra": "Median of 30 runs\nQ1: 677ms, Q3: 1082ms\nAll times: 589, 632, 639, 656, 663, 671, 676, 677, 677, 692, 696, 763, 769, 814, 841, 851, 866, 960, 967, 979, 1061, 1066, 1082, 1133, 1148, 1225, 1240, 1291, 1386, 1387ms"
          },
          {
            "name": "Repomix Pack (Linux)",
            "value": 554,
            "range": "±15",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 547ms, Q3: 562ms\nAll times: 535, 541, 542, 543, 546, 547, 550, 550, 552, 553, 554, 555, 557, 560, 561, 562, 564, 564, 564, 566ms"
          },
          {
            "name": "Repomix Pack (Windows)",
            "value": 1076,
            "range": "±20",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 1068ms, Q3: 1088ms\nAll times: 1053, 1057, 1063, 1064, 1066, 1068, 1070, 1074, 1074, 1075, 1076, 1082, 1083, 1083, 1085, 1088, 1092, 1092, 1104, 1109ms"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "koukun0120@gmail.com",
            "name": "Kazuki Yamada",
            "username": "yamadashy"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "d62821b4c995e7a3fa9421c07ccb6fd7549a3f49",
          "message": "Merge pull request #2032 from yamadashy/renovate/root-non-major-dependencies\n\nfix(deps): update root non-major dependencies",
          "timestamp": "2026-11-14T13:23:13+09:00",
          "tree_id": "0d43d0c37dd366f929416da4b6b77b1093dcfe19",
          "url": "https://github.com/yamadashy/repomix/commit/d62821b4c995e7a3fa9421c07ccb6fd7549a3f49"
        },
        "date": 1794630370493,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "Repomix Pack (macOS)",
            "value": 1108,
            "range": "±181",
            "unit": "ms",
            "extra": "Median of 30 runs\nQ1: 1018ms, Q3: 1199ms\nAll times: 883, 920, 987, 990, 1000, 1011, 1012, 1018, 1023, 1025, 1028, 1054, 1060, 1098, 1103, 1108, 1112, 1121, 1156, 1183, 1186, 1189, 1199, 1218, 1227, 1242, 1270, 1279, 1287, 1471ms"
          },
          {
            "name": "Repomix Pack (Linux)",
            "value": 983,
            "range": "±11",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 975ms, Q3: 986ms\nAll times: 952, 965, 968, 973, 975, 975, 976, 978, 981, 982, 983, 983, 983, 984, 984, 986, 998, 1006, 1010, 1043ms"
          },
          {
            "name": "Repomix Pack (Windows)",
            "value": 1301,
            "range": "±20",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 1290ms, Q3: 1310ms\nAll times: 1272, 1278, 1284, 1286, 1287, 1290, 1292, 1293, 1298, 1299, 1301, 1304, 1307, 1309, 1309, 1310, 1320, 1321, 1323, 1358ms"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "koukun0120@gmail.com",
            "name": "Kazuki Yamada",
            "username": "yamadashy"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "0620b365ebe567f53b8fd1c3ee647765059382bb",
          "message": "Merge pull request #2035 from yamadashy/renovate/major-browser-major-dependencies\n\nchore(deps): update dependency jsdom to v31",
          "timestamp": "2026-11-14T13:27:03+09:00",
          "tree_id": "099c4c34b60f64fa6c5f84819bd62e7fcc81b5b8",
          "url": "https://github.com/yamadashy/repomix/commit/0620b365ebe567f53b8fd1c3ee647765059382bb"
        },
        "date": 1794630515783,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "Repomix Pack (macOS)",
            "value": 799,
            "range": "±53",
            "unit": "ms",
            "extra": "Median of 30 runs\nQ1: 775ms, Q3: 828ms\nAll times: 736, 738, 746, 755, 759, 759, 759, 775, 777, 779, 780, 782, 784, 789, 793, 799, 803, 803, 809, 810, 827, 828, 828, 846, 863, 866, 936, 960, 996, 1011ms"
          },
          {
            "name": "Repomix Pack (Linux)",
            "value": 736,
            "range": "±9",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 731ms, Q3: 740ms\nAll times: 720, 725, 727, 729, 730, 731, 732, 733, 735, 735, 736, 738, 739, 739, 740, 740, 745, 746, 819, 821ms"
          },
          {
            "name": "Repomix Pack (Windows)",
            "value": 1457,
            "range": "±31",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 1446ms, Q3: 1477ms\nAll times: 1425, 1432, 1439, 1441, 1442, 1446, 1449, 1451, 1454, 1457, 1457, 1458, 1459, 1460, 1463, 1477, 1482, 1483, 1496, 1502ms"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "koukun0120@gmail.com",
            "name": "Kazuki Yamada",
            "username": "yamadashy"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "f574c686c8c90349b92c573192095cda84fd4caf",
          "message": "Merge pull request #2038 from yamadashy/perf/bun-compress-worker-cap\n\nperf(core): Cap tree-sitter worker count on Bun when compressing",
          "timestamp": "2026-11-15T00:34:58+09:00",
          "tree_id": "c7d3af210dadfb0348c5ed217f7e6172cd94d6a0",
          "url": "https://github.com/yamadashy/repomix/commit/f574c686c8c90349b92c573192095cda84fd4caf"
        },
        "date": 1794670581765,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "Repomix Pack (macOS)",
            "value": 1003,
            "range": "±308",
            "unit": "ms",
            "extra": "Median of 30 runs\nQ1: 844ms, Q3: 1152ms\nAll times: 720, 749, 749, 769, 825, 826, 831, 844, 906, 920, 936, 947, 955, 964, 988, 1003, 1009, 1018, 1043, 1055, 1128, 1149, 1152, 1153, 1163, 1222, 1263, 1331, 1428, 1499ms"
          },
          {
            "name": "Repomix Pack (Linux)",
            "value": 911,
            "range": "±24",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 897ms, Q3: 921ms\nAll times: 877, 879, 890, 894, 895, 897, 904, 904, 905, 908, 911, 914, 915, 919, 920, 921, 921, 922, 926, 946ms"
          },
          {
            "name": "Repomix Pack (Windows)",
            "value": 1098,
            "range": "±18",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 1089ms, Q3: 1107ms\nAll times: 1079, 1081, 1087, 1088, 1088, 1089, 1091, 1092, 1095, 1097, 1098, 1100, 1101, 1101, 1106, 1107, 1114, 1114, 1124, 1132ms"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "koukun0120@gmail.com",
            "name": "Kazuki Yamada",
            "username": "yamadashy"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "813a886c6aa1d66aaec0b061a4442754529c7bcb",
          "message": "Merge pull request #2040 from yamadashy/renovate/root-non-major-dependencies\n\nfix(deps): update dependency web-tree-sitter to ^0.27.2",
          "timestamp": "2026-11-15T00:36:51+09:00",
          "tree_id": "6ccf6f30fa09842f789959f94caad54a197aa067",
          "url": "https://github.com/yamadashy/repomix/commit/813a886c6aa1d66aaec0b061a4442754529c7bcb"
        },
        "date": 1794670720784,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "Repomix Pack (macOS)",
            "value": 849,
            "range": "±347",
            "unit": "ms",
            "extra": "Median of 30 runs\nQ1: 692ms, Q3: 1039ms\nAll times: 605, 643, 645, 677, 678, 684, 684, 692, 693, 694, 743, 746, 749, 759, 832, 849, 854, 864, 915, 966, 1008, 1023, 1039, 1060, 1083, 1112, 1137, 1151, 1264, 1264ms"
          },
          {
            "name": "Repomix Pack (Linux)",
            "value": 629,
            "range": "±6",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 626ms, Q3: 632ms\nAll times: 610, 616, 620, 622, 625, 626, 626, 628, 628, 628, 629, 629, 630, 630, 630, 632, 636, 636, 641, 646ms"
          },
          {
            "name": "Repomix Pack (Windows)",
            "value": 1433,
            "range": "±19",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 1423ms, Q3: 1442ms\nAll times: 1404, 1405, 1409, 1416, 1418, 1423, 1428, 1431, 1432, 1432, 1433, 1433, 1435, 1438, 1440, 1442, 1444, 1452, 1469, 1480ms"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "koukun0120@gmail.com",
            "name": "Kazuki Yamada",
            "username": "yamadashy"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "3df0d28c6c54b52e99362e84728a28f56f7bb763",
          "message": "Merge pull request #2042 from yamadashy/refactor/remove-handlebars\n\nrefactor(core): Replace Handlebars templates with typed render functions",
          "timestamp": "2026-11-20T23:23:39+09:00",
          "tree_id": "95f60bf2970581fab4647786383acfd8e29a1989",
          "url": "https://github.com/yamadashy/repomix/commit/3df0d28c6c54b52e99362e84728a28f56f7bb763"
        },
        "date": 1795184738647,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "Repomix Pack (macOS)",
            "value": 976,
            "range": "±134",
            "unit": "ms",
            "extra": "Median of 30 runs\nQ1: 909ms, Q3: 1043ms\nAll times: 855, 861, 880, 885, 886, 891, 899, 909, 912, 938, 952, 962, 963, 967, 972, 976, 977, 982, 984, 985, 1019, 1038, 1043, 1052, 1058, 1155, 1161, 1171, 1308, 1406ms"
          },
          {
            "name": "Repomix Pack (Linux)",
            "value": 901,
            "range": "±73",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 886ms, Q3: 959ms\nAll times: 877, 879, 882, 882, 884, 886, 890, 895, 895, 898, 901, 905, 907, 908, 956, 959, 965, 1003, 1021, 1109ms"
          },
          {
            "name": "Repomix Pack (Windows)",
            "value": 1301,
            "range": "±21",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 1291ms, Q3: 1312ms\nAll times: 1277, 1278, 1281, 1281, 1291, 1291, 1295, 1297, 1297, 1301, 1301, 1306, 1308, 1309, 1311, 1312, 1315, 1344, 1346, 1349ms"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "koukun0120@gmail.com",
            "name": "Kazuki Yamada",
            "username": "yamadashy"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "f81e70e1c605754dae35e1e5bc7336396405cef9",
          "message": "Merge pull request #2052 from yamadashy/perf/security-check-worker-scaling\n\nperf(security): Scale security check workers with repository size",
          "timestamp": "2026-11-20T23:58:03+09:00",
          "tree_id": "ac641639e8447e54d9c287852d87a54a32b11178",
          "url": "https://github.com/yamadashy/repomix/commit/f81e70e1c605754dae35e1e5bc7336396405cef9"
        },
        "date": 1795186784025,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "Repomix Pack (macOS)",
            "value": 1074,
            "range": "±199",
            "unit": "ms",
            "extra": "Median of 30 runs\nQ1: 968ms, Q3: 1167ms\nAll times: 715, 868, 910, 913, 943, 944, 952, 968, 1027, 1037, 1043, 1048, 1060, 1061, 1069, 1074, 1097, 1100, 1102, 1106, 1138, 1166, 1167, 1191, 1208, 1215, 1216, 1276, 1334, 1632ms"
          },
          {
            "name": "Repomix Pack (Linux)",
            "value": 887,
            "range": "±34",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 883ms, Q3: 917ms\nAll times: 870, 875, 879, 881, 881, 883, 885, 885, 885, 887, 887, 889, 895, 899, 903, 917, 1012, 1022, 1024, 1034ms"
          },
          {
            "name": "Repomix Pack (Windows)",
            "value": 1020,
            "range": "±13",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 1013ms, Q3: 1026ms\nAll times: 996, 1000, 1010, 1012, 1012, 1013, 1016, 1018, 1019, 1020, 1020, 1021, 1022, 1023, 1023, 1026, 1026, 1034, 1034, 1045ms"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "koukun0120@gmail.com",
            "name": "Kazuki Yamada",
            "username": "yamadashy"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "f0bcc08ab07d2dff2415fa40fb26d07eaf55b4ff",
          "message": "Merge pull request #2055 from yamadashy/refactor/remove-fast-xml-builder\n\nrefactor(core): Replace fast-xml-builder with an in-repo XML serializer",
          "timestamp": "2026-11-21T18:04:33+09:00",
          "tree_id": "645bb51e966a8a1fd05db529e0ae5c5b69023ff6",
          "url": "https://github.com/yamadashy/repomix/commit/f0bcc08ab07d2dff2415fa40fb26d07eaf55b4ff"
        },
        "date": 1795251953423,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "Repomix Pack (macOS)",
            "value": 694,
            "range": "±94",
            "unit": "ms",
            "extra": "Median of 30 runs\nQ1: 633ms, Q3: 727ms\nAll times: 593, 601, 608, 614, 625, 628, 629, 633, 637, 639, 644, 657, 661, 663, 690, 694, 695, 707, 707, 709, 712, 719, 727, 738, 745, 801, 814, 833, 854, 1144ms"
          },
          {
            "name": "Repomix Pack (Linux)",
            "value": 715,
            "range": "±13",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 711ms, Q3: 724ms\nAll times: 705, 706, 708, 710, 710, 711, 713, 713, 715, 715, 715, 716, 719, 720, 721, 724, 724, 725, 727, 729ms"
          },
          {
            "name": "Repomix Pack (Windows)",
            "value": 785,
            "range": "±19",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 781ms, Q3: 800ms\nAll times: 755, 758, 761, 766, 780, 781, 781, 784, 784, 785, 785, 786, 790, 790, 798, 800, 804, 806, 813, 821ms"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "koukun0120@gmail.com",
            "name": "Kazuki Yamada",
            "username": "yamadashy"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "09929ec985a190103f81767f4b9538feea31f5c4",
          "message": "Merge pull request #2056 from yamadashy/renovate/browser-non-major-dependencies\n\nchore(deps): update dependency jsdom to ^31.0.1",
          "timestamp": "2026-11-23T19:30:12+09:00",
          "tree_id": "bb74ec69484993a319fed6220818e0e19af001ec",
          "url": "https://github.com/yamadashy/repomix/commit/09929ec985a190103f81767f4b9538feea31f5c4"
        },
        "date": 1795429937225,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "Repomix Pack (macOS)",
            "value": 1440,
            "range": "±192",
            "unit": "ms",
            "extra": "Median of 30 runs\nQ1: 1333ms, Q3: 1525ms\nAll times: 1032, 1057, 1141, 1208, 1216, 1218, 1255, 1333, 1339, 1352, 1382, 1407, 1407, 1422, 1422, 1440, 1454, 1463, 1465, 1466, 1474, 1524, 1525, 1567, 1568, 1576, 1586, 1694, 1706, 1709ms"
          },
          {
            "name": "Repomix Pack (Linux)",
            "value": 861,
            "range": "±38",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 851ms, Q3: 889ms\nAll times: 842, 844, 846, 849, 850, 851, 854, 855, 859, 860, 861, 861, 871, 873, 873, 889, 945, 950, 971, 976ms"
          },
          {
            "name": "Repomix Pack (Windows)",
            "value": 1059,
            "range": "±14",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 1051ms, Q3: 1065ms\nAll times: 1029, 1046, 1049, 1050, 1051, 1051, 1054, 1055, 1056, 1059, 1059, 1061, 1061, 1064, 1064, 1065, 1066, 1074, 1081, 1109ms"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "koukun0120@gmail.com",
            "name": "Kazuki Yamada",
            "username": "yamadashy"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "f609aadd1e1a9acf43f0d658b62c4f21f95540a0",
          "message": "Merge pull request #2058 from yamadashy/renovate/root-non-major-dependencies\n\nfix(deps): update root non-major dependencies",
          "timestamp": "2026-11-23T19:30:48+09:00",
          "tree_id": "9a3c9fc35a1fe9c07c2ed4966342ae5478976f32",
          "url": "https://github.com/yamadashy/repomix/commit/f609aadd1e1a9acf43f0d658b62c4f21f95540a0"
        },
        "date": 1795430067081,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "Repomix Pack (macOS)",
            "value": 1135,
            "range": "±87",
            "unit": "ms",
            "extra": "Median of 30 runs\nQ1: 1095ms, Q3: 1182ms\nAll times: 868, 1010, 1032, 1062, 1067, 1076, 1081, 1095, 1102, 1106, 1111, 1114, 1122, 1122, 1129, 1135, 1146, 1149, 1151, 1155, 1164, 1171, 1182, 1198, 1206, 1231, 1243, 1255, 1270, 1285ms"
          },
          {
            "name": "Repomix Pack (Linux)",
            "value": 772,
            "range": "±61",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 755ms, Q3: 816ms\nAll times: 705, 728, 734, 737, 740, 755, 756, 758, 758, 772, 772, 782, 787, 797, 803, 816, 820, 821, 832, 845ms"
          },
          {
            "name": "Repomix Pack (Windows)",
            "value": 1062,
            "range": "±23",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 1054ms, Q3: 1077ms\nAll times: 1033, 1047, 1048, 1052, 1053, 1054, 1056, 1059, 1059, 1059, 1062, 1063, 1065, 1070, 1075, 1077, 1077, 1079, 1093, 1094ms"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "koukun0120@gmail.com",
            "name": "Kazuki Yamada",
            "username": "yamadashy"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "98154fcbc9ba0d212d7f5649a7a463b128e58c09",
          "message": "Merge pull request #2070 from yamadashy/feat/secretlint-v14\n\nperf(security): Upgrade to Secretlint v14 and use its built-in recommend preset",
          "timestamp": "2026-11-26T21:43:00+09:00",
          "tree_id": "ea4e6fe06b22f34d8f9fa1e0cb9dfed64e50e2f0",
          "url": "https://github.com/yamadashy/repomix/commit/98154fcbc9ba0d212d7f5649a7a463b128e58c09"
        },
        "date": 1795697080452,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "Repomix Pack (macOS)",
            "value": 1075,
            "range": "±253",
            "unit": "ms",
            "extra": "Median of 30 runs\nQ1: 958ms, Q3: 1211ms\nAll times: 816, 822, 857, 867, 909, 914, 930, 958, 1025, 1036, 1041, 1054, 1058, 1063, 1074, 1075, 1088, 1094, 1102, 1131, 1178, 1193, 1211, 1243, 1255, 1266, 1302, 1413, 1508, 1650ms"
          },
          {
            "name": "Repomix Pack (Linux)",
            "value": 753,
            "range": "±89",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 748ms, Q3: 837ms\nAll times: 738, 740, 745, 746, 747, 748, 748, 748, 753, 753, 753, 755, 762, 784, 795, 837, 839, 843, 866, 869ms"
          },
          {
            "name": "Repomix Pack (Windows)",
            "value": 1337,
            "range": "±29",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 1327ms, Q3: 1356ms\nAll times: 1307, 1313, 1314, 1323, 1327, 1327, 1328, 1331, 1332, 1337, 1337, 1339, 1339, 1351, 1353, 1356, 1365, 1366, 1377, 1394ms"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "koukun0120@gmail.com",
            "name": "Kazuki Yamada",
            "username": "yamadashy"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "d1878aab17b2bab00ff12918cba63eb4812d5abe",
          "message": "Merge pull request #2074 from yamadashy/renovate/browser-non-major-dependencies\n\nchore(deps): update dependency vitest to ^5.1.1",
          "timestamp": "2026-11-29T15:02:03+09:00",
          "tree_id": "5c1296d9a7f736efe1ea804287bea40c567e4c05",
          "url": "https://github.com/yamadashy/repomix/commit/d1878aab17b2bab00ff12918cba63eb4812d5abe"
        },
        "date": 1795932249567,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "Repomix Pack (macOS)",
            "value": 774,
            "range": "±84",
            "unit": "ms",
            "extra": "Median of 30 runs\nQ1: 747ms, Q3: 831ms\nAll times: 681, 714, 716, 718, 720, 735, 736, 747, 750, 754, 761, 764, 769, 771, 773, 774, 786, 803, 807, 808, 828, 829, 831, 864, 879, 904, 921, 925, 953, 973ms"
          },
          {
            "name": "Repomix Pack (Linux)",
            "value": 832,
            "range": "±31",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 822ms, Q3: 853ms\nAll times: 804, 808, 814, 819, 819, 822, 825, 828, 830, 831, 832, 833, 835, 844, 847, 853, 858, 981, 985, 1080ms"
          },
          {
            "name": "Repomix Pack (Windows)",
            "value": 1288,
            "range": "±28",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 1274ms, Q3: 1302ms\nAll times: 1264, 1269, 1269, 1269, 1272, 1274, 1275, 1277, 1281, 1286, 1288, 1289, 1294, 1298, 1299, 1302, 1302, 1310, 1314, 1326ms"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "koukun0120@gmail.com",
            "name": "Kazuki Yamada",
            "username": "yamadashy"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "764e9a7637ce9800ed31c5926f33fd7413d635ca",
          "message": "Merge pull request #2076 from yamadashy/renovate/root-non-major-dependencies\n\nfix(deps): update root non-major dependencies",
          "timestamp": "2026-11-29T15:02:26+09:00",
          "tree_id": "2234a1f8e7471f99073b31243cfe0a278a10491d",
          "url": "https://github.com/yamadashy/repomix/commit/764e9a7637ce9800ed31c5926f33fd7413d635ca"
        },
        "date": 1795932402837,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "Repomix Pack (macOS)",
            "value": 749,
            "range": "±167",
            "unit": "ms",
            "extra": "Median of 30 runs\nQ1: 665ms, Q3: 832ms\nAll times: 641, 642, 643, 648, 658, 659, 664, 665, 675, 675, 685, 719, 724, 736, 738, 749, 751, 759, 767, 785, 797, 812, 832, 834, 851, 857, 895, 899, 910, 939ms"
          },
          {
            "name": "Repomix Pack (Linux)",
            "value": 880,
            "range": "±105",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 862ms, Q3: 967ms\nAll times: 839, 846, 850, 852, 854, 862, 864, 864, 865, 866, 880, 882, 888, 892, 895, 967, 977, 978, 1012, 1180ms"
          },
          {
            "name": "Repomix Pack (Windows)",
            "value": 1131,
            "range": "±21",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 1117ms, Q3: 1138ms\nAll times: 1093, 1110, 1110, 1113, 1114, 1117, 1122, 1125, 1127, 1128, 1131, 1131, 1132, 1133, 1138, 1138, 1144, 1156, 1162, 1179ms"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "koukun0120@gmail.com",
            "name": "Kazuki Yamada",
            "username": "yamadashy"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "a4dbfd8119952283e016805b055735a051c67e09",
          "message": "Merge pull request #2078 from yamadashy/renovate/root-non-major-dependencies\n\nfix(deps): update root non-major dependencies",
          "timestamp": "2026-12-03T00:28:16+09:00",
          "tree_id": "c781aa847a72252772a5035793fc1d4288704312",
          "url": "https://github.com/yamadashy/repomix/commit/a4dbfd8119952283e016805b055735a051c67e09"
        },
        "date": 1796225390601,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "Repomix Pack (macOS)",
            "value": 858,
            "range": "±105",
            "unit": "ms",
            "extra": "Median of 30 runs\nQ1: 805ms, Q3: 910ms\nAll times: 655, 657, 698, 716, 723, 738, 749, 805, 807, 808, 812, 812, 834, 847, 854, 858, 861, 863, 871, 883, 889, 893, 910, 926, 951, 1067, 1070, 1143, 1316, 1362ms"
          },
          {
            "name": "Repomix Pack (Linux)",
            "value": 665,
            "range": "±26",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 651ms, Q3: 677ms\nAll times: 634, 637, 638, 645, 648, 651, 652, 652, 659, 663, 665, 665, 666, 667, 677, 677, 679, 680, 686, 725ms"
          },
          {
            "name": "Repomix Pack (Windows)",
            "value": 1358,
            "range": "±35",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 1336ms, Q3: 1371ms\nAll times: 1309, 1326, 1329, 1334, 1334, 1336, 1336, 1339, 1342, 1348, 1358, 1359, 1359, 1364, 1367, 1371, 1379, 1379, 1380, 1400ms"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "koukun0120@gmail.com",
            "name": "Kazuki Yamada",
            "username": "yamadashy"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "a5b6c5015e91a82754b869e53628af4c13c1e582",
          "message": "Merge pull request #2082 from yamadashy/dependabot/npm_and_yarn/npm_and_yarn-5aab1dbe49\n\nbuild(deps-dev): Bump the npm_and_yarn group across 2 directories with 1 update",
          "timestamp": "2026-12-05T10:04:43+09:00",
          "tree_id": "fa6caf7265521dbadee80e3be08c879cc40aaf29",
          "url": "https://github.com/yamadashy/repomix/commit/a5b6c5015e91a82754b869e53628af4c13c1e582"
        },
        "date": 1796433166686,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "Repomix Pack (macOS)",
            "value": 755,
            "range": "±96",
            "unit": "ms",
            "extra": "Median of 30 runs\nQ1: 709ms, Q3: 805ms\nAll times: 564, 577, 607, 615, 622, 635, 656, 709, 718, 721, 734, 736, 745, 750, 752, 755, 760, 764, 769, 770, 779, 795, 805, 809, 847, 851, 873, 888, 923, 929ms"
          },
          {
            "name": "Repomix Pack (Linux)",
            "value": 849,
            "range": "±43",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 837ms, Q3: 880ms\nAll times: 826, 829, 833, 834, 834, 837, 837, 841, 844, 848, 849, 854, 855, 860, 864, 880, 923, 932, 960, 967ms"
          },
          {
            "name": "Repomix Pack (Windows)",
            "value": 687,
            "range": "±10",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 682ms, Q3: 692ms\nAll times: 669, 677, 678, 680, 681, 682, 683, 684, 684, 685, 687, 688, 689, 690, 692, 692, 696, 698, 698, 717ms"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "koukun0120@gmail.com",
            "name": "Kazuki Yamada",
            "username": "yamadashy"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "0551d201ff8dfb22cb820843754187539ed366bb",
          "message": "Merge pull request #2095 from yamadashy/yamadashy/chore-bump-node-26\n\nchore(deps)!: Bump Node.js to 26.14.0 and drop linux/arm/v7 Docker image",
          "timestamp": "2026-12-06T13:38:37+09:00",
          "tree_id": "cee9a4be3274cf03b55be4f894a4e9444ee0b9b9",
          "url": "https://github.com/yamadashy/repomix/commit/0551d201ff8dfb22cb820843754187539ed366bb"
        },
        "date": 1796532023579,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "Repomix Pack (macOS)",
            "value": 759,
            "range": "±139",
            "unit": "ms",
            "extra": "Median of 30 runs\nQ1: 721ms, Q3: 860ms\nAll times: 602, 624, 624, 689, 690, 690, 697, 721, 722, 723, 730, 731, 750, 751, 752, 759, 760, 765, 781, 802, 816, 819, 860, 861, 868, 881, 929, 965, 991, 1006ms"
          },
          {
            "name": "Repomix Pack (Linux)",
            "value": 813,
            "range": "±72",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 801ms, Q3: 873ms\nAll times: 774, 787, 795, 795, 799, 801, 804, 805, 813, 813, 813, 814, 822, 828, 836, 873, 899, 901, 910, 912ms"
          },
          {
            "name": "Repomix Pack (Windows)",
            "value": 648,
            "range": "±15",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 642ms, Q3: 657ms\nAll times: 636, 639, 639, 640, 640, 642, 643, 645, 645, 647, 648, 652, 653, 654, 657, 657, 660, 679, 695, 753ms"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "koukun0120@gmail.com",
            "name": "Kazuki Yamada",
            "username": "yamadashy"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "c3ef770e3df15894353e39ca4cd4098a2b34db2a",
          "message": "Merge pull request #2096 from yamadashy/ci/fix-actionlint-sc2337\n\nci(perf): Replace grep -q pipeline in gh-pages check to satisfy shellcheck SC2337",
          "timestamp": "2026-12-06T14:22:55+09:00",
          "tree_id": "4dcc8c7cc99e94650c7d070ace6264d0bd599a94",
          "url": "https://github.com/yamadashy/repomix/commit/c3ef770e3df15894353e39ca4cd4098a2b34db2a"
        },
        "date": 1796534686810,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "Repomix Pack (macOS)",
            "value": 793,
            "range": "±102",
            "unit": "ms",
            "extra": "Median of 30 runs\nQ1: 735ms, Q3: 837ms\nAll times: 681, 725, 725, 733, 733, 734, 735, 735, 740, 742, 758, 762, 774, 779, 789, 793, 797, 804, 807, 817, 824, 825, 837, 849, 860, 864, 881, 906, 921, 931ms"
          },
          {
            "name": "Repomix Pack (Linux)",
            "value": 587,
            "range": "±10",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 580ms, Q3: 590ms\nAll times: 567, 574, 579, 580, 580, 580, 581, 583, 583, 584, 587, 588, 588, 588, 589, 590, 591, 592, 595, 597ms"
          },
          {
            "name": "Repomix Pack (Windows)",
            "value": 823,
            "range": "±15",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 815ms, Q3: 830ms\nAll times: 804, 806, 810, 813, 814, 815, 817, 820, 820, 822, 823, 824, 824, 828, 829, 830, 831, 831, 838, 860ms"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "koukun0120@gmail.com",
            "name": "Kazuki Yamada",
            "username": "yamadashy"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "82f9cfdd4f8b829fbc48934e7b7e7f32dbc1ac63",
          "message": "Merge pull request #2088 from yamadashy/renovate/browser-non-major-dependencies\n\nchore(deps): update browser non-major dependencies",
          "timestamp": "2026-12-06T14:49:55+09:00",
          "tree_id": "bab07b31157edc55e89d8ab13e719f7b87617968",
          "url": "https://github.com/yamadashy/repomix/commit/82f9cfdd4f8b829fbc48934e7b7e7f32dbc1ac63"
        },
        "date": 1796536340368,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "Repomix Pack (macOS)",
            "value": 782,
            "range": "±301",
            "unit": "ms",
            "extra": "Median of 30 runs\nQ1: 725ms, Q3: 1026ms\nAll times: 648, 681, 693, 694, 708, 713, 724, 725, 728, 740, 744, 747, 756, 758, 781, 782, 833, 890, 900, 946, 965, 997, 1026, 1029, 1042, 1056, 1095, 1115, 1205, 1260ms"
          },
          {
            "name": "Repomix Pack (Linux)",
            "value": 585,
            "range": "±72",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 574ms, Q3: 646ms\nAll times: 564, 570, 571, 572, 574, 574, 577, 577, 579, 581, 585, 585, 596, 616, 639, 646, 649, 649, 653, 703ms"
          },
          {
            "name": "Repomix Pack (Windows)",
            "value": 1074,
            "range": "±11",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 1068ms, Q3: 1079ms\nAll times: 1052, 1057, 1064, 1064, 1067, 1068, 1068, 1073, 1074, 1074, 1074, 1075, 1076, 1076, 1079, 1079, 1084, 1093, 1123, 1128ms"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "koukun0120@gmail.com",
            "name": "Kazuki Yamada",
            "username": "yamadashy"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "cc1b5d23dac900967281efc05eba74294a568387",
          "message": "Merge pull request #2091 from yamadashy/renovate/root-non-major-dependencies\n\nchore(deps): update root non-major dependencies",
          "timestamp": "2026-12-06T14:50:23+09:00",
          "tree_id": "891c4bc74958b6106152a3558cf79e5eb51f6367",
          "url": "https://github.com/yamadashy/repomix/commit/cc1b5d23dac900967281efc05eba74294a568387"
        },
        "date": 1796536444860,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "Repomix Pack (macOS)",
            "value": 420,
            "range": "±29",
            "unit": "ms",
            "extra": "Median of 30 runs\nQ1: 408ms, Q3: 437ms\nAll times: 380, 398, 403, 404, 405, 405, 406, 408, 409, 410, 412, 413, 415, 416, 417, 420, 425, 425, 430, 430, 432, 434, 437, 442, 443, 449, 457, 471, 474, 483ms"
          },
          {
            "name": "Repomix Pack (Linux)",
            "value": 564,
            "range": "±18",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 558ms, Q3: 576ms\nAll times: 548, 548, 554, 554, 558, 558, 558, 558, 560, 562, 564, 567, 568, 572, 573, 576, 580, 582, 628, 657ms"
          },
          {
            "name": "Repomix Pack (Windows)",
            "value": 679,
            "range": "±24",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 668ms, Q3: 692ms\nAll times: 656, 657, 660, 663, 664, 668, 670, 674, 675, 678, 679, 682, 685, 685, 690, 692, 693, 695, 698, 709ms"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "koukun0120@gmail.com",
            "name": "Kazuki Yamada",
            "username": "yamadashy"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "59960350bd89683c977e40b017a76956f4160a5c",
          "message": "Merge pull request #2097 from yamadashy/yamadashy/chore-node-26-followup\n\nchore(deps): Bump remaining Node.js pins to 26 (website client, Nix, GitHub Action)",
          "timestamp": "2026-12-06T15:13:44+09:00",
          "tree_id": "8d51f443e15c37c3bff4d33334c7ed7f1ae0ec2a",
          "url": "https://github.com/yamadashy/repomix/commit/59960350bd89683c977e40b017a76956f4160a5c"
        },
        "date": 1796537766180,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "Repomix Pack (macOS)",
            "value": 816,
            "range": "±74",
            "unit": "ms",
            "extra": "Median of 30 runs\nQ1: 786ms, Q3: 860ms\nAll times: 716, 745, 746, 758, 758, 769, 782, 786, 787, 788, 788, 788, 790, 797, 807, 816, 817, 821, 829, 832, 841, 855, 860, 881, 908, 920, 923, 963, 1033, 1035ms"
          },
          {
            "name": "Repomix Pack (Linux)",
            "value": 783,
            "range": "±11",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 777ms, Q3: 788ms\nAll times: 765, 771, 772, 773, 774, 777, 778, 778, 781, 782, 783, 784, 785, 786, 786, 788, 793, 799, 852, 881ms"
          },
          {
            "name": "Repomix Pack (Windows)",
            "value": 1120,
            "range": "±43",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 1110ms, Q3: 1153ms\nAll times: 1080, 1100, 1100, 1108, 1109, 1110, 1111, 1113, 1114, 1117, 1120, 1121, 1122, 1128, 1128, 1153, 1196, 1292, 1303, 1317ms"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "koukun0120@gmail.com",
            "name": "Kazuki Yamada",
            "username": "yamadashy"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "878e5115021491cf3bd4e6442900dfd65c1a33ed",
          "message": "Merge pull request #2079 from yamadashy/perf/cache-output-chunk-token-counts\n\nperf(metrics): Cache output chunk token counts for json, parsable and split output",
          "timestamp": "2026-12-06T15:18:52+09:00",
          "tree_id": "0633f5f4e0d497f9f545dc54a697989aad759856",
          "url": "https://github.com/yamadashy/repomix/commit/878e5115021491cf3bd4e6442900dfd65c1a33ed"
        },
        "date": 1796538040210,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "Repomix Pack (macOS)",
            "value": 527,
            "range": "±167",
            "unit": "ms",
            "extra": "Median of 30 runs\nQ1: 489ms, Q3: 656ms\nAll times: 453, 455, 475, 475, 476, 485, 487, 489, 494, 494, 503, 510, 514, 515, 516, 527, 533, 545, 547, 557, 558, 560, 656, 664, 671, 678, 682, 684, 695, 701ms"
          },
          {
            "name": "Repomix Pack (Linux)",
            "value": 427,
            "range": "±18",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 418ms, Q3: 436ms\nAll times: 413, 414, 415, 416, 417, 418, 420, 422, 423, 427, 427, 429, 435, 435, 436, 436, 437, 437, 438, 480ms"
          },
          {
            "name": "Repomix Pack (Windows)",
            "value": 730,
            "range": "±46",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 718ms, Q3: 764ms\nAll times: 709, 713, 717, 717, 718, 718, 718, 721, 721, 725, 730, 730, 731, 732, 761, 764, 796, 820, 844, 846ms"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "koukun0120@gmail.com",
            "name": "Kazuki Yamada",
            "username": "yamadashy"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "dc08761c8e55a2ae83e8a8b17f9b97f6dde75a06",
          "message": "Merge pull request #2099 from yamadashy/chore/tar-v8\n\nfix(deps): Update tar to v8 for symlink escape advisories",
          "timestamp": "2026-12-06T15:30:12+09:00",
          "tree_id": "105c00726595f36fcf7b18caede56157db13219d",
          "url": "https://github.com/yamadashy/repomix/commit/dc08761c8e55a2ae83e8a8b17f9b97f6dde75a06"
        },
        "date": 1796538720781,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "Repomix Pack (macOS)",
            "value": 704,
            "range": "±117",
            "unit": "ms",
            "extra": "Median of 30 runs\nQ1: 651ms, Q3: 768ms\nAll times: 576, 586, 595, 623, 625, 628, 629, 651, 661, 670, 677, 682, 697, 704, 704, 704, 714, 715, 717, 726, 734, 734, 768, 773, 778, 805, 827, 847, 875, 888ms"
          },
          {
            "name": "Repomix Pack (Linux)",
            "value": 759,
            "range": "±13",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 751ms, Q3: 764ms\nAll times: 746, 749, 749, 750, 751, 751, 752, 753, 754, 757, 759, 760, 760, 763, 763, 764, 765, 768, 776, 781ms"
          },
          {
            "name": "Repomix Pack (Windows)",
            "value": 1092,
            "range": "±10",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 1087ms, Q3: 1097ms\nAll times: 1069, 1080, 1081, 1082, 1084, 1087, 1088, 1089, 1090, 1092, 1092, 1094, 1094, 1096, 1096, 1097, 1101, 1103, 1107, 1157ms"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "koukun0120@gmail.com",
            "name": "Kazuki Yamada",
            "username": "yamadashy"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "fe9d277b43fc314f0f71e4b9841e50d66d60f80d",
          "message": "Merge pull request #2043 from mccalpink/fix/2039-best-effort-memory-log\n\nfix(core): Make memory trace logging best-effort",
          "timestamp": "2026-12-06T15:39:37+09:00",
          "tree_id": "9262918ba028db712a48f85000b435ef920d600c",
          "url": "https://github.com/yamadashy/repomix/commit/fe9d277b43fc314f0f71e4b9841e50d66d60f80d"
        },
        "date": 1796539379801,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "Repomix Pack (macOS)",
            "value": 499,
            "range": "±133",
            "unit": "ms",
            "extra": "Median of 30 runs\nQ1: 469ms, Q3: 602ms\nAll times: 452, 455, 457, 461, 466, 467, 467, 469, 472, 474, 474, 476, 483, 492, 498, 499, 500, 534, 550, 570, 575, 576, 602, 638, 643, 648, 659, 711, 742, 812ms"
          },
          {
            "name": "Repomix Pack (Linux)",
            "value": 569,
            "range": "±12",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 566ms, Q3: 578ms\nAll times: 556, 559, 559, 559, 560, 566, 566, 567, 567, 568, 569, 570, 571, 574, 576, 578, 578, 579, 588, 607ms"
          },
          {
            "name": "Repomix Pack (Windows)",
            "value": 1017,
            "range": "±11",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 1011ms, Q3: 1022ms\nAll times: 1006, 1008, 1009, 1011, 1011, 1011, 1013, 1013, 1015, 1016, 1017, 1019, 1020, 1021, 1022, 1022, 1023, 1027, 1032, 1040ms"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "koukun0120@gmail.com",
            "name": "Kazuki Yamada",
            "username": "yamadashy"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "ffbbc17a26620dc739236036257728562571e8ca",
          "message": "Merge pull request #2071 from yamadashy/perf/output-copy-reduction\n\nperf(core): Avoid full-size copies of the output when generating and writing it",
          "timestamp": "2026-12-06T15:48:07+09:00",
          "tree_id": "f4b580d3d0fce35fb246ef2e4deb8d6dd7318e72",
          "url": "https://github.com/yamadashy/repomix/commit/ffbbc17a26620dc739236036257728562571e8ca"
        },
        "date": 1796539844020,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "Repomix Pack (macOS)",
            "value": 507,
            "range": "±47",
            "unit": "ms",
            "extra": "Median of 30 runs\nQ1: 485ms, Q3: 532ms\nAll times: 476, 476, 479, 480, 481, 482, 485, 485, 488, 488, 493, 494, 498, 505, 506, 507, 509, 516, 517, 518, 521, 530, 532, 533, 535, 544, 556, 567, 576, 582ms"
          },
          {
            "name": "Repomix Pack (Linux)",
            "value": 770,
            "range": "±70",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 752ms, Q3: 822ms\nAll times: 735, 742, 743, 744, 745, 752, 757, 763, 765, 767, 770, 771, 772, 790, 822, 822, 826, 835, 836, 860ms"
          },
          {
            "name": "Repomix Pack (Windows)",
            "value": 963,
            "range": "±17",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 954ms, Q3: 971ms\nAll times: 946, 948, 951, 952, 953, 954, 954, 955, 958, 959, 963, 965, 966, 968, 970, 971, 973, 1054, 1060, 1167ms"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "koukun0120@gmail.com",
            "name": "Kazuki Yamada",
            "username": "yamadashy"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "d1c9ad72c045b433ee1ca7280e1f2423af068399",
          "message": "Merge pull request #2111 from yamadashy/renovate/root-non-major-dependencies\n\nfix(deps): update root non-major dependencies",
          "timestamp": "2026-12-12T15:02:27+09:00",
          "tree_id": "5feb8e7ccc22cd73d912103a0039575a158443be",
          "url": "https://github.com/yamadashy/repomix/commit/d1c9ad72c045b433ee1ca7280e1f2423af068399"
        },
        "date": 1797055483147,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "Repomix Pack (macOS)",
            "value": 503,
            "range": "±60",
            "unit": "ms",
            "extra": "Median of 30 runs\nQ1: 473ms, Q3: 533ms\nAll times: 457, 461, 462, 463, 470, 471, 473, 473, 475, 485, 487, 493, 494, 494, 500, 503, 508, 510, 512, 517, 522, 525, 533, 533, 549, 564, 622, 628, 661, 844ms"
          },
          {
            "name": "Repomix Pack (Linux)",
            "value": 757,
            "range": "±89",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 741ms, Q3: 830ms\nAll times: 724, 726, 727, 730, 734, 741, 745, 752, 754, 756, 757, 759, 759, 815, 828, 830, 837, 840, 876, 957ms"
          },
          {
            "name": "Repomix Pack (Windows)",
            "value": 1095,
            "range": "±14",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 1094ms, Q3: 1108ms\nAll times: 1081, 1089, 1092, 1092, 1092, 1094, 1094, 1094, 1094, 1095, 1095, 1097, 1099, 1100, 1102, 1108, 1110, 1111, 1112, 1161ms"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "koukun0120@gmail.com",
            "name": "Kazuki Yamada",
            "username": "yamadashy"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "4eaffc144d35b363ed6db7a9dca38fa590e510b1",
          "message": "Merge pull request #2113 from yamadashy/renovate/github-actions-non-major-dependencies\n\nchore(deps): update github-actions non-major dependencies",
          "timestamp": "2026-12-12T15:02:35+09:00",
          "tree_id": "80c194b2765fdaebd3c11983d05e4ea16dcdee5f",
          "url": "https://github.com/yamadashy/repomix/commit/4eaffc144d35b363ed6db7a9dca38fa590e510b1"
        },
        "date": 1797055587142,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "Repomix Pack (macOS)",
            "value": 726,
            "range": "±193",
            "unit": "ms",
            "extra": "Median of 30 runs\nQ1: 633ms, Q3: 826ms\nAll times: 556, 570, 585, 605, 608, 617, 630, 633, 644, 650, 674, 679, 680, 685, 721, 726, 733, 740, 747, 747, 775, 783, 826, 844, 848, 871, 891, 892, 895, 921ms"
          },
          {
            "name": "Repomix Pack (Linux)",
            "value": 446,
            "range": "±11",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 440ms, Q3: 451ms\nAll times: 427, 432, 436, 436, 439, 440, 443, 444, 445, 445, 446, 446, 446, 447, 450, 451, 451, 453, 454, 457ms"
          },
          {
            "name": "Repomix Pack (Windows)",
            "value": 653,
            "range": "±14",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 648ms, Q3: 662ms\nAll times: 643, 644, 644, 646, 647, 648, 648, 649, 650, 652, 653, 654, 656, 657, 660, 662, 663, 676, 706, 768ms"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "koukun0120@gmail.com",
            "name": "Kazuki Yamada",
            "username": "yamadashy"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "3bd55335b62ad1c9e0ca2b2bfeecbe5ad7abe6d6",
          "message": "Merge pull request #2117 from yamadashy/renovate/browser-non-major-dependencies\n\nchore(deps): update dependency @types/chrome to ^0.3.10",
          "timestamp": "2026-12-13T15:04:13+09:00",
          "tree_id": "bcabd47bb0c5c7b9c240a49186361c17290fd8d6",
          "url": "https://github.com/yamadashy/repomix/commit/3bd55335b62ad1c9e0ca2b2bfeecbe5ad7abe6d6"
        },
        "date": 1797141937243,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "Repomix Pack (macOS)",
            "value": 546,
            "range": "±48",
            "unit": "ms",
            "extra": "Median of 30 runs\nQ1: 524ms, Q3: 572ms\nAll times: 496, 507, 508, 515, 521, 521, 522, 524, 525, 525, 535, 535, 536, 542, 545, 546, 547, 547, 554, 555, 556, 569, 572, 573, 582, 590, 616, 675, 683, 705ms"
          },
          {
            "name": "Repomix Pack (Linux)",
            "value": 561,
            "range": "±11",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 558ms, Q3: 569ms\nAll times: 551, 552, 553, 554, 554, 558, 558, 560, 561, 561, 561, 563, 565, 565, 567, 569, 570, 574, 577, 578ms"
          },
          {
            "name": "Repomix Pack (Windows)",
            "value": 647,
            "range": "±12",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 638ms, Q3: 650ms\nAll times: 609, 612, 614, 623, 631, 638, 641, 641, 646, 646, 647, 647, 647, 648, 649, 650, 655, 660, 666, 668ms"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "koukun0120@gmail.com",
            "name": "Kazuki Yamada",
            "username": "yamadashy"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "f14bb7d669de28bd878c8806be5e8c5984202efd",
          "message": "Merge pull request #2120 from yamadashy/renovate/github-actions-non-major-dependencies\n\nchore(deps): update anthropics/claude-code-action action to v1.0.296",
          "timestamp": "2026-12-13T15:04:21+09:00",
          "tree_id": "153384c136b31a22e776569e615c206e9e707879",
          "url": "https://github.com/yamadashy/repomix/commit/f14bb7d669de28bd878c8806be5e8c5984202efd"
        },
        "date": 1797142005276,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "Repomix Pack (macOS)",
            "value": 601,
            "range": "±162",
            "unit": "ms",
            "extra": "Median of 30 runs\nQ1: 530ms, Q3: 692ms\nAll times: 476, 479, 488, 503, 513, 515, 521, 530, 532, 558, 574, 586, 589, 591, 593, 601, 617, 617, 642, 653, 664, 673, 692, 707, 709, 719, 743, 768, 785, 787ms"
          },
          {
            "name": "Repomix Pack (Linux)",
            "value": 634,
            "range": "±15",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 623ms, Q3: 638ms\nAll times: 615, 615, 618, 619, 621, 623, 627, 628, 632, 632, 634, 634, 634, 636, 637, 638, 639, 640, 646, 654ms"
          },
          {
            "name": "Repomix Pack (Windows)",
            "value": 720,
            "range": "±65",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 706ms, Q3: 771ms\nAll times: 700, 703, 704, 704, 706, 706, 707, 713, 715, 718, 720, 720, 728, 729, 737, 771, 773, 782, 804, 835ms"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "koukun0120@gmail.com",
            "name": "Kazuki Yamada",
            "username": "yamadashy"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "42d274d10ca16f937964e8f6f11a57e5a28878a7",
          "message": "Merge pull request #2119 from yamadashy/yamadashy/fix-mcp-sandbox-path\n\nfix(mcp): Handle sandbox path edge cases",
          "timestamp": "2026-12-14T23:31:51+09:00",
          "tree_id": "e638614f18a6f0b38745685893c7340e02bb6461",
          "url": "https://github.com/yamadashy/repomix/commit/42d274d10ca16f937964e8f6f11a57e5a28878a7"
        },
        "date": 1797258795514,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "Repomix Pack (macOS)",
            "value": 683,
            "range": "±238",
            "unit": "ms",
            "extra": "Median of 30 runs\nQ1: 589ms, Q3: 827ms\nAll times: 500, 509, 514, 514, 514, 551, 586, 589, 612, 616, 620, 635, 646, 651, 664, 683, 701, 705, 760, 774, 791, 818, 827, 828, 859, 867, 887, 914, 1004, 1006ms"
          },
          {
            "name": "Repomix Pack (Linux)",
            "value": 746,
            "range": "±18",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 740ms, Q3: 758ms\nAll times: 731, 734, 737, 740, 740, 740, 741, 743, 743, 745, 746, 746, 749, 750, 755, 758, 762, 764, 768, 769ms"
          },
          {
            "name": "Repomix Pack (Windows)",
            "value": 814,
            "range": "±13",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 809ms, Q3: 822ms\nAll times: 794, 796, 800, 802, 806, 809, 811, 812, 814, 814, 814, 815, 819, 821, 821, 822, 823, 825, 831, 834ms"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "koukun0120@gmail.com",
            "name": "Kazuki Yamada",
            "username": "yamadashy"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "73daab87f995a65d1627335caf290c962c1f927f",
          "message": "Merge pull request #2118 from yamadashy/yamadashy/fast-check-property-tests\n\ntest: Add fast-check property tests for core string and path helpers",
          "timestamp": "2026-12-14T23:44:48+09:00",
          "tree_id": "993e23c42b1bdc525d83e57727e3379c08e1e7fa",
          "url": "https://github.com/yamadashy/repomix/commit/73daab87f995a65d1627335caf290c962c1f927f"
        },
        "date": 1797259578525,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "Repomix Pack (macOS)",
            "value": 1007,
            "range": "±150",
            "unit": "ms",
            "extra": "Median of 30 runs\nQ1: 906ms, Q3: 1056ms\nAll times: 833, 838, 843, 879, 885, 904, 906, 906, 919, 935, 955, 968, 972, 977, 988, 1007, 1008, 1015, 1024, 1036, 1041, 1047, 1056, 1058, 1087, 1093, 1099, 1106, 1108, 1464ms"
          },
          {
            "name": "Repomix Pack (Linux)",
            "value": 478,
            "range": "±14",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 472ms, Q3: 486ms\nAll times: 458, 459, 462, 465, 471, 472, 474, 476, 476, 478, 478, 481, 483, 484, 485, 486, 490, 490, 492, 503ms"
          },
          {
            "name": "Repomix Pack (Windows)",
            "value": 1016,
            "range": "±13",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 1008ms, Q3: 1021ms\nAll times: 999, 1001, 1002, 1002, 1006, 1008, 1010, 1011, 1014, 1014, 1016, 1017, 1018, 1019, 1021, 1021, 1029, 1037, 1039, 1051ms"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "koukun0120@gmail.com",
            "name": "Kazuki Yamada",
            "username": "yamadashy"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "c922d32911e04a46c5c330f75c58ac142616fcc3",
          "message": "Merge pull request #2121 from yamadashy/yamadashy/fix-prototype-key-language-lookup\n\nfix(core): Ignore Object.prototype names in path-keyed lookups",
          "timestamp": "2026-12-15T00:20:31+09:00",
          "tree_id": "cd909219bcb5031d30e69239e85f3daaa30b478b",
          "url": "https://github.com/yamadashy/repomix/commit/c922d32911e04a46c5c330f75c58ac142616fcc3"
        },
        "date": 1797261713458,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "Repomix Pack (macOS)",
            "value": 736,
            "range": "±296",
            "unit": "ms",
            "extra": "Median of 30 runs\nQ1: 586ms, Q3: 882ms\nAll times: 490, 533, 542, 544, 552, 555, 571, 586, 590, 592, 618, 661, 675, 704, 708, 736, 767, 769, 799, 819, 839, 845, 882, 885, 895, 907, 915, 939, 947, 1084ms"
          },
          {
            "name": "Repomix Pack (Linux)",
            "value": 492,
            "range": "±63",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 485ms, Q3: 548ms\nAll times: 454, 469, 473, 479, 481, 485, 488, 489, 489, 492, 492, 521, 529, 537, 538, 548, 549, 554, 568, 569ms"
          },
          {
            "name": "Repomix Pack (Windows)",
            "value": 1109,
            "range": "±185",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 1002ms, Q3: 1187ms\nAll times: 990, 997, 999, 1000, 1002, 1002, 1007, 1009, 1012, 1016, 1109, 1112, 1146, 1161, 1173, 1187, 1218, 1221, 1224, 1289ms"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "koukun0120@gmail.com",
            "name": "Kazuki Yamada",
            "username": "yamadashy"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "fe4c244a4a215cdb2b1902e97597635411000905",
          "message": "Merge pull request #2122 from yamadashy/test/prop-comments-chunks-wrapper\n\ntest: Add property tests for comment removal, chunked encoding and output wrapper",
          "timestamp": "2026-12-15T23:44:45+09:00",
          "tree_id": "cd21f5291939b2770b157ed6a0de8ce846e7758d",
          "url": "https://github.com/yamadashy/repomix/commit/fe4c244a4a215cdb2b1902e97597635411000905"
        },
        "date": 1797346004049,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "Repomix Pack (macOS)",
            "value": 812,
            "range": "±281",
            "unit": "ms",
            "extra": "Median of 30 runs\nQ1: 651ms, Q3: 932ms\nAll times: 578, 586, 593, 614, 627, 635, 636, 651, 651, 703, 755, 765, 788, 793, 798, 812, 813, 820, 834, 868, 892, 909, 932, 932, 1026, 1050, 1086, 1110, 1161, 1231ms"
          },
          {
            "name": "Repomix Pack (Linux)",
            "value": 774,
            "range": "±14",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 764ms, Q3: 778ms\nAll times: 759, 762, 762, 763, 763, 764, 765, 769, 770, 771, 774, 774, 775, 776, 776, 778, 780, 780, 784, 835ms"
          },
          {
            "name": "Repomix Pack (Windows)",
            "value": 1122,
            "range": "±273",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 1029ms, Q3: 1302ms\nAll times: 998, 1013, 1026, 1028, 1029, 1029, 1030, 1042, 1109, 1122, 1122, 1141, 1159, 1218, 1266, 1302, 1338, 1404, 1535, 1761ms"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "koukun0120@gmail.com",
            "name": "Kazuki Yamada",
            "username": "yamadashy"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "dfa769a592135c4064cd7cd63278f9c6f34edf14",
          "message": "Merge pull request #2125 from yamadashy/yamadashy/docs-fix-output-patterns\n\ndocs(config): Clarify that output.patterns and input.processors use minimatch",
          "timestamp": "2026-12-16T00:37:25+09:00",
          "tree_id": "75f3954c9255f246fe279bb0edb7275aa4a9bf1c",
          "url": "https://github.com/yamadashy/repomix/commit/dfa769a592135c4064cd7cd63278f9c6f34edf14"
        },
        "date": 1797349164102,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "Repomix Pack (macOS)",
            "value": 1089,
            "range": "±242",
            "unit": "ms",
            "extra": "Median of 30 runs\nQ1: 981ms, Q3: 1223ms\nAll times: 803, 844, 857, 884, 927, 934, 958, 981, 1002, 1010, 1014, 1031, 1075, 1082, 1086, 1089, 1105, 1144, 1163, 1178, 1192, 1219, 1223, 1258, 1290, 1294, 1382, 1391, 1534, 1536ms"
          },
          {
            "name": "Repomix Pack (Linux)",
            "value": 530,
            "range": "±43",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 507ms, Q3: 550ms\nAll times: 496, 497, 501, 502, 507, 507, 512, 513, 520, 520, 530, 532, 534, 535, 538, 550, 552, 566, 596, 602ms"
          },
          {
            "name": "Repomix Pack (Windows)",
            "value": 1011,
            "range": "±17",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 1002ms, Q3: 1019ms\nAll times: 980, 993, 1000, 1000, 1001, 1002, 1002, 1003, 1005, 1006, 1011, 1012, 1012, 1013, 1013, 1019, 1052, 1147, 1172, 1173ms"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "koukun0120@gmail.com",
            "name": "Kazuki Yamada",
            "username": "yamadashy"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "12fbd658a31cd534fbd89d49ce24ad5a185f434c",
          "message": "Merge pull request #2124 from yamadashy/yamadashy/fix-escape-glob-pattern\n\nfix: Match stdin paths literally, keep multi-root display paths unique, and fix attach_packed_output metrics",
          "timestamp": "2026-12-16T23:55:09+09:00",
          "tree_id": "c85d17df23c0e0a1f0a5eedc5500801ef5086e34",
          "url": "https://github.com/yamadashy/repomix/commit/12fbd658a31cd534fbd89d49ce24ad5a185f434c"
        },
        "date": 1797432997799,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "Repomix Pack (macOS)",
            "value": 570,
            "range": "±123",
            "unit": "ms",
            "extra": "Median of 30 runs\nQ1: 537ms, Q3: 660ms\nAll times: 478, 492, 501, 507, 513, 527, 529, 537, 539, 546, 549, 549, 553, 561, 562, 570, 588, 593, 599, 611, 612, 614, 660, 678, 688, 689, 716, 763, 786, 840ms"
          },
          {
            "name": "Repomix Pack (Linux)",
            "value": 703,
            "range": "±14",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 694ms, Q3: 708ms\nAll times: 689, 689, 691, 693, 693, 694, 696, 700, 702, 703, 703, 705, 705, 706, 708, 708, 714, 722, 733, 814ms"
          },
          {
            "name": "Repomix Pack (Windows)",
            "value": 850,
            "range": "±18",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 840ms, Q3: 858ms\nAll times: 822, 827, 832, 837, 840, 840, 841, 843, 849, 850, 850, 853, 854, 854, 855, 858, 862, 862, 866, 918ms"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "koukun0120@gmail.com",
            "name": "Kazuki Yamada",
            "username": "yamadashy"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "20127d7188f98616ef707e9e2bb54e9308dc105e",
          "message": "Merge pull request #2142 from yamadashy/renovate/browser-non-major-dependencies\n\nchore(deps): update browser non-major dependencies",
          "timestamp": "2026-12-19T15:03:03+09:00",
          "tree_id": "91d926c94d22eb8ffa37fe860636e64afb6ba7ae",
          "url": "https://github.com/yamadashy/repomix/commit/20127d7188f98616ef707e9e2bb54e9308dc105e"
        },
        "date": 1797660352265,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "Repomix Pack (macOS)",
            "value": 784,
            "range": "±141",
            "unit": "ms",
            "extra": "Median of 30 runs\nQ1: 706ms, Q3: 847ms\nAll times: 559, 596, 647, 656, 663, 682, 704, 706, 717, 720, 728, 736, 766, 767, 774, 784, 787, 796, 798, 806, 816, 825, 847, 856, 861, 864, 865, 941, 1018, 1040ms"
          },
          {
            "name": "Repomix Pack (Linux)",
            "value": 529,
            "range": "±64",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 480ms, Q3: 544ms\nAll times: 465, 469, 470, 473, 476, 480, 480, 482, 484, 495, 529, 530, 538, 539, 540, 544, 546, 558, 594, 606ms"
          },
          {
            "name": "Repomix Pack (Windows)",
            "value": 620,
            "range": "±15",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 615ms, Q3: 630ms\nAll times: 601, 603, 606, 607, 613, 615, 618, 618, 620, 620, 620, 621, 622, 624, 626, 630, 631, 638, 650, 652ms"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "koukun0120@gmail.com",
            "name": "Kazuki Yamada",
            "username": "yamadashy"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "22802d162b2a74af782a90410258da79c27cba05",
          "message": "Merge pull request #2146 from yamadashy/renovate/root-non-major-dependencies\n\nfix(deps): update root non-major dependencies",
          "timestamp": "2026-12-19T15:03:53+09:00",
          "tree_id": "c0df6c17525e64f190b8001e7bff78078ada7caf",
          "url": "https://github.com/yamadashy/repomix/commit/22802d162b2a74af782a90410258da79c27cba05"
        },
        "date": 1797660538054,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "Repomix Pack (macOS)",
            "value": 713,
            "range": "±53",
            "unit": "ms",
            "extra": "Median of 30 runs\nQ1: 682ms, Q3: 735ms\nAll times: 650, 656, 661, 665, 668, 679, 680, 682, 685, 687, 693, 695, 695, 700, 709, 713, 718, 723, 730, 731, 732, 732, 735, 738, 756, 776, 800, 875, 1036, 1055ms"
          },
          {
            "name": "Repomix Pack (Linux)",
            "value": 762,
            "range": "±11",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 758ms, Q3: 769ms\nAll times: 751, 753, 753, 758, 758, 758, 758, 760, 760, 762, 762, 764, 765, 766, 769, 769, 775, 778, 859, 955ms"
          },
          {
            "name": "Repomix Pack (Windows)",
            "value": 874,
            "range": "±12",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 868ms, Q3: 880ms\nAll times: 862, 865, 867, 867, 868, 868, 869, 869, 870, 871, 874, 874, 875, 878, 879, 880, 885, 887, 891, 891ms"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "koukun0120@gmail.com",
            "name": "Kazuki Yamada",
            "username": "yamadashy"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "3ff0db48404ffd7de46ef78467aacc184b3cb6ba",
          "message": "Merge pull request #2149 from yamadashy/renovate/github-actions-non-major-dependencies\n\nchore(deps): update anthropics/claude-code-action action to v1.0.298",
          "timestamp": "2026-12-19T17:13:41+09:00",
          "tree_id": "e78d2dbef28ce4d1fc446e89faf89afbfb70e954",
          "url": "https://github.com/yamadashy/repomix/commit/3ff0db48404ffd7de46ef78467aacc184b3cb6ba"
        },
        "date": 1797668106175,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "Repomix Pack (macOS)",
            "value": 543,
            "range": "±53",
            "unit": "ms",
            "extra": "Median of 30 runs\nQ1: 526ms, Q3: 579ms\nAll times: 503, 504, 511, 516, 517, 518, 524, 526, 527, 528, 530, 534, 535, 541, 542, 543, 543, 550, 550, 551, 551, 560, 579, 583, 601, 603, 620, 636, 666, 675ms"
          },
          {
            "name": "Repomix Pack (Linux)",
            "value": 476,
            "range": "±8",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 472ms, Q3: 480ms\nAll times: 465, 469, 469, 470, 472, 472, 472, 474, 476, 476, 476, 477, 477, 480, 480, 480, 482, 485, 486, 490ms"
          },
          {
            "name": "Repomix Pack (Windows)",
            "value": 795,
            "range": "±12",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 792ms, Q3: 804ms\nAll times: 771, 777, 783, 786, 788, 792, 792, 794, 794, 794, 795, 796, 798, 801, 801, 804, 804, 806, 813, 840ms"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "koukun0120@gmail.com",
            "name": "Kazuki Yamada",
            "username": "yamadashy"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "b34ce44dd72aaa1c026669d25ecb4d4d5477c0a4",
          "message": "Merge pull request #2151 from yamadashy/test/prop-mcp-metrics-splitpatterns\n\ntest: Add property tests for MCP output tools, output chunking and pattern splitting",
          "timestamp": "2026-12-19T17:53:21+09:00",
          "tree_id": "1de6cb52e9f04d634f3aad42697f598bdfd23d59",
          "url": "https://github.com/yamadashy/repomix/commit/b34ce44dd72aaa1c026669d25ecb4d4d5477c0a4"
        },
        "date": 1797670495974,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "Repomix Pack (macOS)",
            "value": 715,
            "range": "±106",
            "unit": "ms",
            "extra": "Median of 30 runs\nQ1: 676ms, Q3: 782ms\nAll times: 642, 646, 660, 670, 673, 674, 675, 676, 678, 681, 683, 683, 684, 692, 692, 715, 738, 742, 754, 757, 758, 765, 782, 785, 808, 811, 838, 867, 901, 929ms"
          },
          {
            "name": "Repomix Pack (Linux)",
            "value": 479,
            "range": "±15",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 473ms, Q3: 488ms\nAll times: 461, 461, 468, 469, 473, 473, 475, 477, 477, 478, 479, 480, 481, 486, 488, 488, 507, 539, 571, 582ms"
          },
          {
            "name": "Repomix Pack (Windows)",
            "value": 619,
            "range": "±25",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 607ms, Q3: 632ms\nAll times: 588, 588, 603, 604, 607, 607, 608, 610, 611, 618, 619, 621, 624, 626, 627, 632, 636, 641, 645, 676ms"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "koukun0120@gmail.com",
            "name": "Kazuki Yamada",
            "username": "yamadashy"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "bcf2db535c455ba8b106289fa65689ca22a5b158",
          "message": "Merge pull request #2152 from yamadashy/yamadashy/test-fast-check-property-2\n\ntest: Add property tests for output self-ignore, compress, remote refs and parsable XML",
          "timestamp": "2026-12-19T22:43:12+09:00",
          "tree_id": "03dc854c2546a63784756d3ede428a714cff9b36",
          "url": "https://github.com/yamadashy/repomix/commit/bcf2db535c455ba8b106289fa65689ca22a5b158"
        },
        "date": 1797687909928,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "Repomix Pack (macOS)",
            "value": 656,
            "range": "±134",
            "unit": "ms",
            "extra": "Median of 30 runs\nQ1: 586ms, Q3: 720ms\nAll times: 550, 553, 558, 573, 575, 579, 585, 586, 588, 598, 599, 601, 642, 646, 654, 656, 657, 664, 666, 678, 678, 683, 720, 734, 734, 768, 772, 773, 775, 786ms"
          },
          {
            "name": "Repomix Pack (Linux)",
            "value": 560,
            "range": "±32",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 554ms, Q3: 586ms\nAll times: 548, 549, 550, 553, 554, 554, 555, 558, 558, 559, 560, 561, 566, 571, 580, 586, 586, 588, 591, 610ms"
          },
          {
            "name": "Repomix Pack (Windows)",
            "value": 1143,
            "range": "±29",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 1138ms, Q3: 1167ms\nAll times: 1116, 1123, 1128, 1134, 1136, 1138, 1140, 1142, 1142, 1143, 1143, 1149, 1153, 1157, 1165, 1167, 1179, 1184, 1191, 1204ms"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "koukun0120@gmail.com",
            "name": "Kazuki Yamada",
            "username": "yamadashy"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "37750b3823461b3e2ac9de979f5cd75461f3d943",
          "message": "Merge pull request #2153 from yamadashy/fix/file-read-decoding-prop\n\ntest(core): Add a decoding property for readRawFile",
          "timestamp": "2026-12-19T23:28:57+09:00",
          "tree_id": "691071598cc75d00c18b0ccfe32d026502dc21ec",
          "url": "https://github.com/yamadashy/repomix/commit/37750b3823461b3e2ac9de979f5cd75461f3d943"
        },
        "date": 1797690635704,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "Repomix Pack (macOS)",
            "value": 705,
            "range": "±73",
            "unit": "ms",
            "extra": "Median of 30 runs\nQ1: 669ms, Q3: 742ms\nAll times: 614, 630, 646, 654, 655, 662, 664, 669, 670, 671, 691, 696, 696, 696, 697, 705, 708, 709, 711, 717, 724, 731, 742, 743, 755, 765, 771, 778, 792, 863ms"
          },
          {
            "name": "Repomix Pack (Linux)",
            "value": 443,
            "range": "±37",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 434ms, Q3: 471ms\nAll times: 424, 430, 433, 433, 433, 434, 438, 440, 441, 442, 443, 445, 452, 453, 454, 471, 487, 493, 502, 538ms"
          },
          {
            "name": "Repomix Pack (Windows)",
            "value": 588,
            "range": "±11",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 584ms, Q3: 595ms\nAll times: 581, 581, 583, 583, 584, 584, 586, 588, 588, 588, 588, 589, 590, 594, 595, 595, 596, 596, 597, 660ms"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "koukun0120@gmail.com",
            "name": "Kazuki Yamada",
            "username": "yamadashy"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "b297e419eac03caf6f5c54ef2ddbff19ce37b5fd",
          "message": "chore(skills): Add verify-repomix skill with feature map (#2154)\n\n* chore(skills): Add verify-repomix skill with feature map\n\nAdd a repo-local skill that builds and drives the real CLI and MCP server\non a generated sample git repo, compares packed outputs with a baseline\nbuilt from origin/main, and keeps the evidence after cleanup. A feature\nmap under features/ covers the main user-facing areas.\n\nintent(verify-skill): give agents a scripted way to prove CLI and MCP behavior before declaring work done, following the pstack verification-skill shape\ndecision(verify-isolation): one mktemp run dir per run with TMPDIR and XDG_CONFIG_HOME pointed into it, so parallel worktrees share no token cache, MCP outputs or global config; no ports needed since MCP is stdio\ndecision(verify-baseline): git archive the base ref into the run dir instead of git worktree add, so the shared worktree list is never touched\ndecision(verify-mcp): dependency-free JSON-RPC client in mcp-call.mjs; the repo ships only the server SDK\nrejected(verify-logs-diff): diffing CLI logs between base and head; spinner frames vary per run\nlearned(verify-node): version-manager shims (mise) resolve node per directory and fail in a temp dir, so verify.sh pins the binary resolved from the repo root\nlearned(mcp-tools): file_system_* tools exist only under --sandbox; remote, skill and attach tools only without it\n\nCo-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>\n\n* fix(skills): Make verify-repomix checks fail closed\n\nAddress review findings on the verify-repomix helpers: checks that could\npass without evidence now fail, compare only accepts completed runs bound\nto the build they exercised, and hand-driven commands go through a run\nsubcommand that resolves node like the rest of the script.\n\nintent(verify-skill): address bot and owner review on #2154\ndecision(verify-evidence): cli writes COMPLETE with the build id only after all cases pass; compare requires both markers and a new baseline deletes old base evidence\ndecision(verify-run): add `verify.sh run <head|base>` instead of documenting a NODE variable, so docs never call a bare node from the temp sample\ndecision(mcp-sandbox-check): add an in-root read as a control and assert the path-scope error text, not any error\nlearned(repomix-stdin): --stdin is not an exact list; include patterns add matches and ignore rules still drop listed paths\nrejected(verify-trust): sandboxing the build itself; documented that the run dir isolates state, not trust\n\nCo-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>\n\n* fix(skills): Bind verify-repomix evidence to the lib/ build\n\nCOMPLETE recorded only the commit and a coarse dirty flag, so evidence\nfrom an older lib/ build still passed compare after a rebuild. Record a\nfingerprint of lib/ and have compare refuse markers that no longer match\nthe current builds.\n\nintent(verify-evidence): address follow-up review on #2154\ndecision(verify-evidence): hash lib/ with node so it works on macOS and Linux without sha256sum\nlearned(verify-evidence): counting untracked files in the dirty flag matters; a branch that only adds sources looked clean\n\nCo-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>\n\n* fix(skills): Fingerprint the launcher and lockfile, fail on hash errors\n\nExtend the verify-repomix build fingerprint beyond lib/ and make a failed\nfingerprint stop cli and compare instead of recording an empty value.\nAlso set Windows temp and config env vars and document running the\nremote case on both labels.\n\nintent(verify-evidence): address the second round of review on #2154\ndecision(verify-evidence): fingerprint lib/, bin/repomix.cjs and package-lock.json; the lockfile stands in for node_modules, which is too large to hash per run\nlearned(bash-errexit): errexit is not inherited inside $(...), so a die in a command substitution only exits the subshell; check each substitution explicitly\n\nCo-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>\n\n---------\n\nCo-authored-by: Claude Opus 5.5 <noreply@anthropic.com>",
          "timestamp": "2026-12-20T00:13:41+09:00",
          "tree_id": "84a3625b9997ff58595f85b2c69e3484b1685dee",
          "url": "https://github.com/yamadashy/repomix/commit/b297e419eac03caf6f5c54ef2ddbff19ce37b5fd"
        },
        "date": 1797693350516,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "Repomix Pack (macOS)",
            "value": 499,
            "range": "±26",
            "unit": "ms",
            "extra": "Median of 30 runs\nQ1: 484ms, Q3: 510ms\nAll times: 452, 456, 458, 458, 460, 462, 469, 484, 486, 486, 487, 490, 491, 492, 498, 499, 504, 504, 505, 506, 506, 508, 510, 512, 516, 531, 537, 554, 571, 587ms"
          },
          {
            "name": "Repomix Pack (Linux)",
            "value": 485,
            "range": "±45",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 483ms, Q3: 528ms\nAll times: 475, 477, 477, 477, 482, 483, 483, 483, 484, 485, 485, 488, 488, 498, 506, 528, 547, 548, 548, 589ms"
          },
          {
            "name": "Repomix Pack (Windows)",
            "value": 999,
            "range": "±171",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 985ms, Q3: 1156ms\nAll times: 977, 978, 978, 983, 985, 985, 990, 992, 998, 999, 999, 1001, 1011, 1022, 1064, 1156, 1182, 1245, 1260, 1449ms"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "koukun0120@gmail.com",
            "name": "Kazuki Yamada",
            "username": "yamadashy"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "10d4f800894f385a1b47655e32bc3eafdace9441",
          "message": "Merge pull request #2157 from yamadashy/fix/small-output-fixes\n\nfix(core): Remove empty lines from all files, keep source line numbers and refresh git sort counts",
          "timestamp": "2026-12-20T00:30:13+09:00",
          "tree_id": "eb420c67dd62cb7fce55da86f21790bcfe0d4796",
          "url": "https://github.com/yamadashy/repomix/commit/10d4f800894f385a1b47655e32bc3eafdace9441"
        },
        "date": 1797694317294,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "Repomix Pack (macOS)",
            "value": 685,
            "range": "±137",
            "unit": "ms",
            "extra": "Median of 30 runs\nQ1: 638ms, Q3: 775ms\nAll times: 579, 584, 585, 596, 599, 602, 612, 638, 654, 659, 664, 668, 669, 673, 677, 685, 689, 718, 751, 754, 762, 762, 775, 811, 825, 843, 862, 948, 1036, 1259ms"
          },
          {
            "name": "Repomix Pack (Linux)",
            "value": 691,
            "range": "±23",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 684ms, Q3: 707ms\nAll times: 673, 674, 678, 681, 682, 684, 685, 689, 689, 690, 691, 691, 692, 694, 705, 707, 768, 769, 790, 800ms"
          },
          {
            "name": "Repomix Pack (Windows)",
            "value": 746,
            "range": "±31",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 732ms, Q3: 763ms\nAll times: 715, 718, 728, 728, 732, 732, 738, 738, 743, 744, 746, 751, 754, 754, 756, 763, 769, 770, 771, 773ms"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "koukun0120@gmail.com",
            "name": "Kazuki Yamada",
            "username": "yamadashy"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "9979f31767342f9c19a93ca8b4a39cfeb94e984e",
          "message": "Merge pull request #2155 from yamadashy/yamadashy/test-compress-property-remaining\n\nfix(core): Keep multi-line signatures and CSS selector lists in --compress",
          "timestamp": "2026-12-20T00:33:40+09:00",
          "tree_id": "6e3025e6569c4f45601a1cdddb0a7d9c77ae1db2",
          "url": "https://github.com/yamadashy/repomix/commit/9979f31767342f9c19a93ca8b4a39cfeb94e984e"
        },
        "date": 1797694505377,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "Repomix Pack (macOS)",
            "value": 641,
            "range": "±127",
            "unit": "ms",
            "extra": "Median of 30 runs\nQ1: 591ms, Q3: 718ms\nAll times: 517, 520, 522, 527, 537, 553, 566, 591, 605, 606, 607, 620, 624, 628, 637, 641, 659, 664, 666, 669, 681, 708, 718, 750, 775, 793, 798, 803, 812, 875ms"
          },
          {
            "name": "Repomix Pack (Linux)",
            "value": 571,
            "range": "±7",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 567ms, Q3: 574ms\nAll times: 558, 564, 565, 566, 567, 567, 568, 568, 570, 570, 571, 572, 572, 572, 573, 574, 575, 577, 594, 606ms"
          },
          {
            "name": "Repomix Pack (Windows)",
            "value": 1090,
            "range": "±19",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 1077ms, Q3: 1096ms\nAll times: 1070, 1074, 1075, 1076, 1076, 1077, 1080, 1087, 1088, 1088, 1090, 1091, 1091, 1094, 1095, 1096, 1096, 1102, 1107, 1122ms"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "koukun0120@gmail.com",
            "name": "Kazuki Yamada",
            "username": "yamadashy"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "036d3a703c6288e9c4a4c7380fc3939267c2d486",
          "message": "Merge pull request #2159 from yamadashy/chore/renovate-own-packages-no-cooldown\n\nchore(deps): Skip release cooldown for own @repomix packages",
          "timestamp": "2026-12-20T01:24:01+09:00",
          "tree_id": "d250e074101bd76cf3ea40d22e424f092a978bf9",
          "url": "https://github.com/yamadashy/repomix/commit/036d3a703c6288e9c4a4c7380fc3939267c2d486"
        },
        "date": 1797697522808,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "Repomix Pack (macOS)",
            "value": 791,
            "range": "±144",
            "unit": "ms",
            "extra": "Median of 30 runs\nQ1: 730ms, Q3: 874ms\nAll times: 652, 678, 703, 706, 708, 727, 728, 730, 739, 747, 764, 778, 785, 787, 788, 791, 795, 821, 830, 832, 845, 860, 874, 884, 889, 937, 937, 1048, 1186, 1686ms"
          },
          {
            "name": "Repomix Pack (Linux)",
            "value": 478,
            "range": "±5",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 475ms, Q3: 480ms\nAll times: 467, 470, 472, 473, 473, 475, 475, 475, 475, 476, 478, 478, 478, 479, 480, 480, 481, 481, 483, 485ms"
          },
          {
            "name": "Repomix Pack (Windows)",
            "value": 813,
            "range": "±10",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 808ms, Q3: 818ms\nAll times: 797, 801, 802, 806, 806, 808, 808, 811, 812, 812, 813, 813, 814, 816, 816, 818, 819, 826, 829, 835ms"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "koukun0120@gmail.com",
            "name": "Kazuki Yamada",
            "username": "yamadashy"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "62508768078663cd90d108739784dd0469b51679",
          "message": "Merge pull request #2161 from yamadashy/renovate/browser-non-major-dependencies\n\nchore(deps): update dependency tsx to ^4.23.16",
          "timestamp": "2026-12-20T14:55:21+09:00",
          "tree_id": "6107bd8b1256e8a0b8176854beeeb1bd6630322d",
          "url": "https://github.com/yamadashy/repomix/commit/62508768078663cd90d108739784dd0469b51679"
        },
        "date": 1797746212158,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "Repomix Pack (macOS)",
            "value": 676,
            "range": "±88",
            "unit": "ms",
            "extra": "Median of 30 runs\nQ1: 629ms, Q3: 717ms\nAll times: 477, 486, 528, 546, 560, 605, 612, 629, 636, 643, 649, 650, 668, 671, 673, 676, 688, 694, 696, 701, 709, 716, 717, 723, 726, 749, 751, 764, 790, 827ms"
          },
          {
            "name": "Repomix Pack (Linux)",
            "value": 575,
            "range": "±8",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 571ms, Q3: 579ms\nAll times: 563, 564, 565, 566, 570, 571, 572, 573, 573, 575, 575, 576, 577, 579, 579, 579, 587, 588, 608, 618ms"
          },
          {
            "name": "Repomix Pack (Windows)",
            "value": 1116,
            "range": "±29",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 1092ms, Q3: 1121ms\nAll times: 1082, 1086, 1086, 1090, 1091, 1092, 1093, 1094, 1096, 1102, 1116, 1118, 1119, 1120, 1120, 1121, 1121, 1122, 1132, 1139ms"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "koukun0120@gmail.com",
            "name": "Kazuki Yamada",
            "username": "yamadashy"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "b46c47f2f27f21b761b83d8895b010894bc275aa",
          "message": "Merge pull request #2158 from yamadashy/renovate/root-non-major-dependencies\n\nchore(deps): update dependency @biomejs/biome to ^2.6.11",
          "timestamp": "2026-12-20T14:59:33+09:00",
          "tree_id": "9ee3a2137bf0c089fca9bb0264865ecca692b63b",
          "url": "https://github.com/yamadashy/repomix/commit/b46c47f2f27f21b761b83d8895b010894bc275aa"
        },
        "date": 1797746480148,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "Repomix Pack (macOS)",
            "value": 721,
            "range": "±116",
            "unit": "ms",
            "extra": "Median of 30 runs\nQ1: 684ms, Q3: 800ms\nAll times: 663, 669, 670, 671, 679, 680, 681, 684, 706, 707, 708, 708, 710, 718, 720, 721, 733, 742, 765, 768, 779, 781, 800, 801, 813, 816, 822, 823, 836, 839ms"
          },
          {
            "name": "Repomix Pack (Linux)",
            "value": 778,
            "range": "±20",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 775ms, Q3: 795ms\nAll times: 768, 771, 772, 772, 773, 775, 775, 776, 776, 777, 778, 783, 784, 787, 789, 795, 854, 890, 898, 914ms"
          },
          {
            "name": "Repomix Pack (Windows)",
            "value": 1126,
            "range": "±17",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 1121ms, Q3: 1138ms\nAll times: 1107, 1108, 1110, 1112, 1116, 1121, 1123, 1123, 1124, 1125, 1126, 1128, 1128, 1129, 1136, 1138, 1138, 1141, 1141, 1156ms"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "koukun0120@gmail.com",
            "name": "Kazuki Yamada",
            "username": "yamadashy"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "75e3f39b0385e4fec9a370f013cc84324fae6d42",
          "message": "Merge pull request #2114 from yamadashy/dependabot/npm_and_yarn/browser/npm_and_yarn-4c289f5062\n\nbuild(deps): Bump css-what from 6.2.2 to 8.1.0 in /browser in the npm_and_yarn group across 1 directory",
          "timestamp": "2026-12-20T15:00:13+09:00",
          "tree_id": "1efaab4e81d6b1ab3ae0de63fddec91c058693ec",
          "url": "https://github.com/yamadashy/repomix/commit/75e3f39b0385e4fec9a370f013cc84324fae6d42"
        },
        "date": 1797746628448,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "Repomix Pack (macOS)",
            "value": 699,
            "range": "±243",
            "unit": "ms",
            "extra": "Median of 30 runs\nQ1: 609ms, Q3: 852ms\nAll times: 525, 533, 554, 557, 562, 566, 603, 609, 620, 622, 649, 661, 667, 681, 693, 699, 701, 728, 791, 799, 809, 829, 852, 856, 872, 892, 958, 961, 1104, 1113ms"
          },
          {
            "name": "Repomix Pack (Linux)",
            "value": 458,
            "range": "±24",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 447ms, Q3: 471ms\nAll times: 439, 443, 443, 443, 444, 447, 449, 450, 450, 454, 458, 458, 461, 467, 471, 471, 490, 521, 540, 552ms"
          },
          {
            "name": "Repomix Pack (Windows)",
            "value": 822,
            "range": "±24",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 811ms, Q3: 835ms\nAll times: 800, 802, 807, 808, 811, 811, 817, 818, 820, 821, 822, 826, 827, 828, 830, 835, 838, 871, 871, 1144ms"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "koukun0120@gmail.com",
            "name": "Kazuki Yamada",
            "username": "yamadashy"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "4432a16a4bc3f8e7ad2632d0f8794d7bc86887a4",
          "message": "Merge pull request #2163 from yamadashy/chore/bump-node-26.15.1\n\nchore(deps): Bump Node.js to 26.15.1",
          "timestamp": "2026-12-20T15:12:46+09:00",
          "tree_id": "e13a460faba74ff2a3d62f6af2c94f194d70e44e",
          "url": "https://github.com/yamadashy/repomix/commit/4432a16a4bc3f8e7ad2632d0f8794d7bc86887a4"
        },
        "date": 1797747250127,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "Repomix Pack (macOS)",
            "value": 603,
            "range": "±146",
            "unit": "ms",
            "extra": "Median of 30 runs\nQ1: 526ms, Q3: 672ms\nAll times: 498, 500, 507, 509, 522, 522, 524, 526, 534, 543, 548, 550, 562, 572, 575, 603, 604, 621, 650, 651, 654, 668, 672, 693, 720, 754, 755, 772, 782, 801ms"
          },
          {
            "name": "Repomix Pack (Linux)",
            "value": 570,
            "range": "±32",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 554ms, Q3: 586ms\nAll times: 541, 542, 547, 549, 552, 554, 558, 559, 560, 563, 570, 570, 570, 574, 582, 586, 595, 608, 620, 644ms"
          },
          {
            "name": "Repomix Pack (Windows)",
            "value": 929,
            "range": "±19",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 924ms, Q3: 943ms\nAll times: 893, 893, 900, 905, 921, 924, 926, 927, 928, 928, 929, 933, 940, 941, 942, 943, 944, 952, 963, 971ms"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "koukun0120@gmail.com",
            "name": "Kazuki Yamada",
            "username": "yamadashy"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "5ac722991e52465c301a27e427ea24e822364f2b",
          "message": "Merge pull request #2167 from yamadashy/chore/renovate-split-major\n\nchore(renovate): Split major updates per package",
          "timestamp": "2026-12-20T16:24:22+09:00",
          "tree_id": "e1db26f74549e1dcf67b0499c586b86935d0a433",
          "url": "https://github.com/yamadashy/repomix/commit/5ac722991e52465c301a27e427ea24e822364f2b"
        },
        "date": 1797751542792,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "Repomix Pack (macOS)",
            "value": 447,
            "range": "±31",
            "unit": "ms",
            "extra": "Median of 30 runs\nQ1: 444ms, Q3: 475ms\nAll times: 423, 437, 438, 441, 442, 443, 443, 444, 445, 445, 445, 446, 447, 447, 447, 447, 457, 460, 467, 467, 470, 472, 475, 479, 480, 482, 486, 493, 554, 558ms"
          },
          {
            "name": "Repomix Pack (Linux)",
            "value": 673,
            "range": "±19",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 670ms, Q3: 689ms\nAll times: 661, 661, 664, 665, 667, 670, 670, 671, 673, 673, 673, 674, 675, 687, 688, 689, 766, 779, 820, 929ms"
          },
          {
            "name": "Repomix Pack (Windows)",
            "value": 1094,
            "range": "±21",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 1087ms, Q3: 1108ms\nAll times: 1077, 1078, 1081, 1082, 1085, 1087, 1090, 1090, 1091, 1094, 1094, 1099, 1102, 1106, 1108, 1108, 1114, 1114, 1123, 1133ms"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "koukun0120@gmail.com",
            "name": "Kazuki Yamada",
            "username": "yamadashy"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "3f2a25fc92c28d2aa4c574de2d95e6db9ea6cb54",
          "message": "Merge pull request #2162 from yamadashy/renovate/root-non-major-dependencies\n\nfix(deps): update root non-major dependencies",
          "timestamp": "2026-12-20T16:54:49+09:00",
          "tree_id": "228cde2f3f735db7b4501481d14313212029b220",
          "url": "https://github.com/yamadashy/repomix/commit/3f2a25fc92c28d2aa4c574de2d95e6db9ea6cb54"
        },
        "date": 1797753429354,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "Repomix Pack (macOS)",
            "value": 502,
            "range": "±44",
            "unit": "ms",
            "extra": "Median of 30 runs\nQ1: 470ms, Q3: 514ms\nAll times: 445, 450, 451, 453, 457, 461, 462, 470, 471, 473, 484, 493, 493, 494, 499, 502, 503, 509, 512, 513, 513, 514, 514, 521, 524, 526, 539, 589, 617, 669ms"
          },
          {
            "name": "Repomix Pack (Linux)",
            "value": 469,
            "range": "±6",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 466ms, Q3: 472ms\nAll times: 462, 463, 463, 464, 465, 466, 467, 468, 468, 468, 469, 470, 470, 471, 472, 472, 473, 473, 474, 475ms"
          },
          {
            "name": "Repomix Pack (Windows)",
            "value": 818,
            "range": "±13",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 809ms, Q3: 822ms\nAll times: 798, 802, 805, 806, 809, 809, 813, 814, 818, 818, 818, 818, 819, 821, 822, 822, 830, 834, 847, 900ms"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "koukun0120@gmail.com",
            "name": "Kazuki Yamada",
            "username": "yamadashy"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "fb32eb9fa841ca84d276065dd3ac48a1a7b89ae3",
          "message": "chore(skills): Add boundary cases from past bugs to verify-repomix (#2173)\n\n* chore(skills): Add boundary cases from past bugs to verify-repomix\n\nReplaying 12 past serious bugs against verify-repomix caught none with\nthe existing cases: the sample had no boundary inputs. Add the 10 that\nreproduce with a small sample addition as permanent checks. Each new\ncheck passes on main and fails on the commit before its fix.\n\nintent(verify-coverage): owner approved turning the outcome-2 replay (0/12 caught) into permanent checks, all except the remote (#1726) and website server (#2134) bugs\ndecision(verify-sample): put boundary files in the generated sample and extend existing cases (xml, compress, remove-comments) where the flag already matches, adding new cases only for new flags\ndecision(mcp-fixtures): create the #1960 config fixture under the run's tmp/ and the #1769 symlink only for the duration of the sandbox check, so CLI cases never see them\nconstraint(remove-comments): shell and CSS checks guard current behavior and must keep passing after the #2044 strip-comments rewrite\nrejected(verify-remote-case): #1726 needs a remote holding legacy repopack files; --remote only accepts real hosts, so there is no controlled fixture\nlearned(verify-sample): a bug fixed at commit X still fails the cases of every bug fixed after X, so pre-fix proofs must read the specific check, not the overall exit code\n\nCo-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>\n\n* fix(skills): Tighten verify-repomix boundary checks from review\n\nAddress review on #2173: the #1725 sample now puts the longest backtick\nrun only in the diff, the compress and stdin-literal checks close gaps a\npartial regression could slip through, the #1960 check gets a positive\ncontrol, and MCP fixtures are cleaned up even when mcp-call.mjs fails early.\n\nintent(verify-review): address owner, coderabbit and claude review on #2173\ndecision(markdown-diffs): committed docs/code.md uses a 4-backtick fence and the edit a 3-backtick one, so the check needs a 5-backtick diff fence; verified that dropping the diff inputs from calculateMarkdownDelimiter now fails it\ndecision(mcp-cleanup): register fixture removal in a set that fail() drains before process.exit, and replace a stale gateway link before creating it\nrejected(sandbox-refusal): accepting an isError refusal for the symlink pack; an unrelated pack error would then pass silently, so the check keeps today's silent-skip behavior\ndecision(token-tree-doc): describe the src/ row format instead of a token count that moves with every sample change\n\nCo-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>\n\n* fix(skills): Use a per-process symlink in the verify-repomix sandbox check\n\nThe #1769 check used a fixed `gateway` name in the shared sample and\nremoved whatever was there. Overlapping sandbox runs on one run could\ndelete each other's link and report a false pass, and an existing file\nnamed `gateway` was lost. Use `verify-gateway-<pid>`, remove only a link\nthis process created, and keep one failing cleanup from skipping the rest.\n\nintent(verify-review): address the second round of claude and coderabbit review on #2173\ndecision(mcp-link): per-process link name plus an ownership flag instead of rm-then-link; symlinkSync never overwrites, so a foreign path is never deleted\nlearned(mcp-link): verified head and base --sandbox in parallel on one run: head ok, pre-fix base still fails with matches 1, and a regular file named gateway survives\n\nCo-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>\n\n---------\n\nCo-authored-by: Claude Opus 5.5 <noreply@anthropic.com>",
          "timestamp": "2026-12-20T19:02:09+09:00",
          "tree_id": "9d8059223c781e88750adb44bc121166dcf5483f",
          "url": "https://github.com/yamadashy/repomix/commit/fb32eb9fa841ca84d276065dd3ac48a1a7b89ae3"
        },
        "date": 1797761030410,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "Repomix Pack (macOS)",
            "value": 537,
            "range": "±84",
            "unit": "ms",
            "extra": "Median of 30 runs\nQ1: 501ms, Q3: 585ms\nAll times: 483, 486, 486, 491, 492, 493, 501, 501, 504, 507, 509, 516, 517, 520, 530, 537, 538, 549, 555, 556, 560, 564, 585, 603, 669, 673, 709, 724, 733, 1172ms"
          },
          {
            "name": "Repomix Pack (Linux)",
            "value": 556,
            "range": "±66",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 555ms, Q3: 621ms\nAll times: 538, 550, 551, 554, 554, 555, 555, 555, 555, 556, 556, 557, 558, 558, 561, 621, 630, 631, 638, 641ms"
          },
          {
            "name": "Repomix Pack (Windows)",
            "value": 1035,
            "range": "±43",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 1015ms, Q3: 1058ms\nAll times: 988, 1004, 1006, 1015, 1015, 1015, 1018, 1030, 1032, 1034, 1035, 1038, 1039, 1052, 1056, 1058, 1187, 1324, 1349, 1576ms"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "koukun0120@gmail.com",
            "name": "Kazuki Yamada",
            "username": "yamadashy"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "13cc18dcdbe7ab8c82032ffd817b899ad5050d19",
          "message": "Merge pull request #2174 from yamadashy/renovate/browser-non-major-dependencies\n\nchore(deps): update dependency jsdom to ^31.3.0",
          "timestamp": "2026-12-20T19:18:11+09:00",
          "tree_id": "1922bd70e556cfaa22ca35d8c8ddbd113a8fdf3f",
          "url": "https://github.com/yamadashy/repomix/commit/13cc18dcdbe7ab8c82032ffd817b899ad5050d19"
        },
        "date": 1797761967218,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "Repomix Pack (macOS)",
            "value": 689,
            "range": "±127",
            "unit": "ms",
            "extra": "Median of 30 runs\nQ1: 596ms, Q3: 723ms\nAll times: 524, 531, 552, 561, 565, 571, 595, 596, 597, 607, 618, 658, 662, 670, 686, 689, 689, 691, 706, 714, 716, 718, 723, 745, 763, 770, 788, 885, 891, 1044ms"
          },
          {
            "name": "Repomix Pack (Linux)",
            "value": 468,
            "range": "±7",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 466ms, Q3: 473ms\nAll times: 456, 458, 460, 465, 466, 466, 467, 468, 468, 468, 468, 470, 470, 472, 472, 473, 474, 476, 478, 482ms"
          },
          {
            "name": "Repomix Pack (Windows)",
            "value": 818,
            "range": "±18",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 807ms, Q3: 825ms\nAll times: 796, 800, 801, 806, 806, 807, 810, 814, 814, 818, 818, 818, 819, 823, 823, 825, 831, 835, 841, 843ms"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "koukun0120@gmail.com",
            "name": "Kazuki Yamada",
            "username": "yamadashy"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "3a00567a278ae7ca341483a7158ca04b418de50e",
          "message": "Merge pull request #2168 from yamadashy/feat/compress-elixir\n\nfeat(core): Add Elixir support to --compress",
          "timestamp": "2026-12-20T19:24:40+09:00",
          "tree_id": "edc928a23219b0ad23082b94c256b63eb5868309",
          "url": "https://github.com/yamadashy/repomix/commit/3a00567a278ae7ca341483a7158ca04b418de50e"
        },
        "date": 1797762373628,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "Repomix Pack (macOS)",
            "value": 507,
            "range": "±108",
            "unit": "ms",
            "extra": "Median of 30 runs\nQ1: 484ms, Q3: 592ms\nAll times: 446, 448, 450, 455, 457, 471, 477, 484, 485, 487, 487, 487, 492, 493, 498, 507, 520, 526, 549, 552, 555, 583, 592, 608, 611, 614, 650, 712, 734, 812ms"
          },
          {
            "name": "Repomix Pack (Linux)",
            "value": 641,
            "range": "±80",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 628ms, Q3: 708ms\nAll times: 613, 620, 624, 625, 627, 628, 630, 631, 637, 638, 641, 643, 646, 704, 705, 708, 713, 714, 715, 734ms"
          },
          {
            "name": "Repomix Pack (Windows)",
            "value": 1048,
            "range": "±35",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 1033ms, Q3: 1068ms\nAll times: 1016, 1021, 1029, 1030, 1031, 1033, 1039, 1039, 1043, 1046, 1048, 1048, 1050, 1052, 1061, 1068, 1097, 1123, 1178, 1275ms"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "koukun0120@gmail.com",
            "name": "Kazuki Yamada",
            "username": "yamadashy"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "6f3861d4407915fd55e6e926bf44b5b9417954f7",
          "message": "Merge pull request #2169 from yamadashy/renovate/git-up-9.x\n\nchore(deps): update dependency git-up to v9",
          "timestamp": "2026-12-20T19:35:06+09:00",
          "tree_id": "b6c4809eb00e138aa45131b484768c7307a305f4",
          "url": "https://github.com/yamadashy/repomix/commit/6f3861d4407915fd55e6e926bf44b5b9417954f7"
        },
        "date": 1797763041763,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "Repomix Pack (macOS)",
            "value": 460,
            "range": "±37",
            "unit": "ms",
            "extra": "Median of 30 runs\nQ1: 449ms, Q3: 486ms\nAll times: 443, 445, 447, 447, 448, 449, 449, 449, 450, 451, 452, 453, 455, 457, 458, 460, 462, 465, 466, 477, 481, 482, 486, 487, 488, 491, 493, 496, 514, 539ms"
          },
          {
            "name": "Repomix Pack (Linux)",
            "value": 438,
            "range": "±8",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 434ms, Q3: 442ms\nAll times: 430, 432, 432, 433, 434, 434, 436, 436, 438, 438, 438, 438, 441, 441, 442, 442, 446, 451, 453, 502ms"
          },
          {
            "name": "Repomix Pack (Windows)",
            "value": 708,
            "range": "±12",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 706ms, Q3: 718ms\nAll times: 697, 698, 702, 704, 705, 706, 706, 707, 707, 708, 708, 713, 714, 715, 717, 718, 721, 721, 730, 733ms"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "koukun0120@gmail.com",
            "name": "Kazuki Yamada",
            "username": "yamadashy"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "4cf603cfabe245fe237efc188ff670ed17f26e6e",
          "message": "Merge pull request #2172 from yamadashy/renovate/globby-17.x\n\nfix(deps): update dependency globby to v17",
          "timestamp": "2026-12-20T19:35:27+09:00",
          "tree_id": "32b24f35659f31e354f07c846742efa23c51b8b3",
          "url": "https://github.com/yamadashy/repomix/commit/4cf603cfabe245fe237efc188ff670ed17f26e6e"
        },
        "date": 1797763215321,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "Repomix Pack (macOS)",
            "value": 571,
            "range": "±69",
            "unit": "ms",
            "extra": "Median of 30 runs\nQ1: 530ms, Q3: 599ms\nAll times: 487, 501, 508, 513, 514, 515, 530, 530, 530, 538, 541, 548, 551, 556, 562, 571, 575, 578, 591, 593, 594, 598, 599, 602, 608, 611, 636, 649, 699, 750ms"
          },
          {
            "name": "Repomix Pack (Linux)",
            "value": 402,
            "range": "±16",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 394ms, Q3: 410ms\nAll times: 390, 390, 391, 393, 394, 394, 396, 397, 398, 400, 402, 403, 406, 409, 409, 410, 421, 435, 452, 469ms"
          },
          {
            "name": "Repomix Pack (Windows)",
            "value": 803,
            "range": "±15",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 796ms, Q3: 811ms\nAll times: 780, 783, 783, 791, 793, 796, 798, 800, 802, 802, 803, 804, 806, 809, 810, 811, 812, 812, 816, 824ms"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "koukun0120@gmail.com",
            "name": "Kazuki Yamada",
            "username": "yamadashy"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "3217425efb63baf4c6b2181746783d0fa2961d44",
          "message": "Merge pull request #2177 from yamadashy/fix/git-url-parse-17\n\nfix(deps): Update git-url-parse to v17 and reject local paths as remotes",
          "timestamp": "2026-12-20T22:14:48+09:00",
          "tree_id": "8a037eb4f99171469c92c89c0c37ee1a21189dcd",
          "url": "https://github.com/yamadashy/repomix/commit/3217425efb63baf4c6b2181746783d0fa2961d44"
        },
        "date": 1797772578864,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "Repomix Pack (macOS)",
            "value": 644,
            "range": "±202",
            "unit": "ms",
            "extra": "Median of 30 runs\nQ1: 606ms, Q3: 808ms\nAll times: 504, 534, 549, 567, 576, 590, 606, 606, 616, 617, 623, 629, 636, 640, 644, 644, 651, 665, 674, 684, 691, 734, 808, 817, 828, 838, 858, 913, 956, 991ms"
          },
          {
            "name": "Repomix Pack (Linux)",
            "value": 525,
            "range": "±27",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 514ms, Q3: 541ms\nAll times: 506, 506, 506, 511, 514, 514, 518, 520, 521, 522, 525, 528, 531, 532, 536, 541, 571, 585, 596, 603ms"
          },
          {
            "name": "Repomix Pack (Windows)",
            "value": 645,
            "range": "±35",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 628ms, Q3: 663ms\nAll times: 598, 606, 614, 615, 620, 628, 631, 636, 636, 644, 645, 647, 648, 654, 660, 663, 670, 670, 672, 745ms"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "koukun0120@gmail.com",
            "name": "Kazuki Yamada",
            "username": "yamadashy"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "96c837277110729f7ea936622e75c05a74bbe304",
          "message": "test(core): Add golden tests for remove-comments (#2176)\n\n* test(core): Add golden tests for remove-comments\n\nintent(remove-comments): Make JS and TS output changes in #2160 visible during review\ndecision(fixtures): Compare raw output for every supported extension with adjacent file snapshots\nconstraint(baseline): Preserve current truncations and retained comments from #2044 until the scanner changes\n\nCo-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>\n\n* ci(codeql): Skip remove-comments golden fixtures\n\nintent(codeql): Avoid escaping alerts on source samples read as text for #2044\ndecision(analysis): Exclude only the fixture directory so CodeQL still checks the runner and production code\n\nCo-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>\n\n---------\n\nCo-authored-by: Claude Opus 5.5 <noreply@anthropic.com>",
          "timestamp": "2026-12-20T23:08:39+09:00",
          "tree_id": "955217d022ab4372e424b5a6d0874e25add94482",
          "url": "https://github.com/yamadashy/repomix/commit/96c837277110729f7ea936622e75c05a74bbe304"
        },
        "date": 1797775798772,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "Repomix Pack (macOS)",
            "value": 681,
            "range": "±62",
            "unit": "ms",
            "extra": "Median of 30 runs\nQ1: 639ms, Q3: 701ms\nAll times: 579, 603, 609, 621, 626, 634, 638, 639, 652, 653, 655, 657, 659, 669, 670, 681, 693, 694, 694, 695, 698, 700, 701, 704, 732, 734, 741, 773, 797, 909ms"
          },
          {
            "name": "Repomix Pack (Linux)",
            "value": 532,
            "range": "±38",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 523ms, Q3: 561ms\nAll times: 509, 510, 513, 517, 520, 523, 524, 525, 525, 528, 532, 534, 537, 540, 548, 561, 575, 615, 627, 633ms"
          },
          {
            "name": "Repomix Pack (Windows)",
            "value": 903,
            "range": "±98",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 893ms, Q3: 991ms\nAll times: 873, 886, 886, 888, 890, 893, 894, 897, 901, 902, 903, 906, 907, 910, 926, 991, 999, 1006, 1010, 1017ms"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "koukun0120@gmail.com",
            "name": "Kazuki Yamada",
            "username": "yamadashy"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "f95e0f22e9e8397f2de1b15e4792d849c826a069",
          "message": "Merge pull request #2175 from yamadashy/renovate/root-non-major-dependencies\n\nfix(deps): update root non-major dependencies",
          "timestamp": "2026-12-20T23:14:43+09:00",
          "tree_id": "652af2d324b02712aaeeee772242955951a6e221",
          "url": "https://github.com/yamadashy/repomix/commit/f95e0f22e9e8397f2de1b15e4792d849c826a069"
        },
        "date": 1797776174626,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "Repomix Pack (macOS)",
            "value": 764,
            "range": "±107",
            "unit": "ms",
            "extra": "Median of 30 runs\nQ1: 686ms, Q3: 793ms\nAll times: 529, 530, 569, 592, 672, 674, 678, 686, 691, 691, 691, 694, 699, 702, 723, 764, 767, 769, 781, 784, 786, 789, 793, 807, 849, 888, 919, 990, 1007, 1086ms"
          },
          {
            "name": "Repomix Pack (Linux)",
            "value": 725,
            "range": "±81",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 714ms, Q3: 795ms\nAll times: 700, 704, 708, 709, 709, 714, 715, 716, 716, 719, 725, 726, 729, 757, 770, 795, 804, 808, 823, 823ms"
          },
          {
            "name": "Repomix Pack (Windows)",
            "value": 999,
            "range": "±14",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 994ms, Q3: 1008ms\nAll times: 958, 983, 985, 985, 988, 994, 994, 994, 994, 997, 999, 1001, 1001, 1001, 1005, 1008, 1010, 1017, 1027, 1030ms"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "koukun0120@gmail.com",
            "name": "Kazuki Yamada",
            "username": "yamadashy"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "fa29116ec120de766ee97db9e39de64c7076bb89",
          "message": "ci(core): Verify the Repomix CLI and MCP server on every PR and main push (#2180)\n\nintent(ci): Catch regressions in the built CLI and both MCP modes before release.\ndecision(ci): Use a separate workflow because the existing CI skips some paths and PR targets.\nlearned(verification): Plain and parsable-lines could exit successfully without producing output.\n\nCo-authored-by: Claude Opus 5.5 <noreply@anthropic.com>",
          "timestamp": "2026-12-21T00:15:55+09:00",
          "tree_id": "9fde0939bdd76f7f0ec9b98eee79f18cbf70c2e3",
          "url": "https://github.com/yamadashy/repomix/commit/fa29116ec120de766ee97db9e39de64c7076bb89"
        },
        "date": 1797779850488,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "Repomix Pack (macOS)",
            "value": 595,
            "range": "±176",
            "unit": "ms",
            "extra": "Median of 30 runs\nQ1: 509ms, Q3: 685ms\nAll times: 476, 477, 481, 482, 487, 493, 502, 509, 511, 519, 523, 540, 566, 587, 589, 595, 615, 615, 631, 655, 662, 662, 685, 685, 694, 698, 707, 751, 790, 952ms"
          },
          {
            "name": "Repomix Pack (Linux)",
            "value": 386,
            "range": "±6",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 383ms, Q3: 389ms\nAll times: 378, 381, 382, 382, 383, 383, 384, 384, 385, 386, 386, 387, 387, 388, 388, 389, 390, 392, 398, 400ms"
          },
          {
            "name": "Repomix Pack (Windows)",
            "value": 614,
            "range": "±27",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 607ms, Q3: 634ms\nAll times: 593, 594, 594, 601, 606, 607, 610, 611, 611, 613, 614, 619, 621, 628, 630, 634, 665, 669, 696, 701ms"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "koukun0120@gmail.com",
            "name": "Kazuki Yamada",
            "username": "yamadashy"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "f4753fe02c6920c9de08679ac57567c7da168b03",
          "message": "perf(ci): Track Bun and --compress in the benchmark history (#2179)\n\n* perf(ci): Track Bun and --compress in the benchmark history\n\nAdd Bun 1.5.0 series and --compress / --style json cases to the\nmain-branch benchmark that publishes to gh-pages, so runtime and\ncompress-path performance is tracked over time.\n\nintent(ci): Track Bun over time now that Bun 1.5 improved Worker + WASM performance, and catch regressions in --compress and non-xml output, which the xml-only bench never exercised\ndecision(ci): Keep \"Repomix Pack (<OS>)\" unchanged so the existing chart stays continuous; new cases get new series names\ndecision(ci): Pin Bun to 1.5.0 so the Bun series moves only on repomix changes or a deliberate Bun bump\ndecision(ci): Interleave cases with a rotating order so runner load drift hits all series evenly\ndecision(ci): Put the same-runner Bun/Node ratio and runner CPU in the extra text instead of new charts, since absolute medians are bimodal across runner hardware\nrejected(ci): Separate ratio series, to avoid doubling the chart count for data already derivable from the extra text\nconstraint(ci): Bun rarely throws from process.memoryUsage() on Linux, so single failed runs are tolerated\nlearned(ci): A case failing every run now still uploads the other cases before failing the job, so a Bun breakage does not drop the Node history\n\nCo-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>\n\n* fix(ci): Harden the benchmark history against partial failures\n\nAddress review feedback on the Bun benchmark cases.\n\nintent(ci): A broken or hung runtime should fail visibly without dropping the other series for that commit\ndecision(ci): Treat a case as broken when fewer than half of its runs succeed, so a mostly crashing Bun is not published as a one-sample median\ndecision(ci): Add a 120s per-run timeout so a hung run becomes a normal failed run instead of a job timeout that skips the upload\ndecision(ci): Let setup-bun fail without skipping the Node cases, and record each runtime's actual version in the extra text so a fallback Bun is visible\ndecision(ci): Raise the job timeout to 25 minutes for the 5x larger macOS run\ndecision(ci): Refer to the Node baseline by id instead of array index\nlearned(ci): download-artifact extracts flat into the target path when only one artifact matches, so the combine step now reads both layouts\n\nCo-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>\n\n* fix(ci): Stop running benchmark cases that can no longer pass\n\nA per-run timeout alone did not protect partial results: a case that\nhangs on every run could still exhaust the job timeout.\n\nintent(ci): Keep the Node series publishable even when a Bun case hangs or crashes on every run\ndecision(ci): Drop a case on its first timeout, and after it exceeds its failure budget (runs - minSuccessfulRuns, warmups included)\ndecision(ci): Lower the per-run timeout to 30s since a self-pack takes a few seconds, and kill with SIGKILL because a child stuck in CPU-bound JS cannot run repomix's SIGTERM handler\ndecision(ci): Compute the Bun/Node ratio only when the Node baseline met the success threshold\n\nCo-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>\n\n* docs(ci): Clarify the benchmark failure budget comment\n\nCo-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>\n\n---------\n\nCo-authored-by: Claude Opus 5.5 <noreply@anthropic.com>",
          "timestamp": "2026-12-21T00:22:18+09:00",
          "tree_id": "d4e48dfc902f67ecd7b499853225c1d438ba2321",
          "url": "https://github.com/yamadashy/repomix/commit/f4753fe02c6920c9de08679ac57567c7da168b03"
        },
        "date": 1797780377007,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "Repomix Pack (macOS)",
            "value": 542,
            "range": "±67",
            "unit": "ms",
            "extra": "Median of 30 runs\nQ1: 518ms, Q3: 585ms\nAll times: 466, 470, 476, 487, 493, 500, 507, 518, 521, 527, 531, 534, 535, 538, 540, 542, 542, 545, 545, 551, 554, 568, 585, 607, 612, 618, 641, 676, 683, 852ms\nRunner: Apple M1 (Virtual) x3\nRuntime: node v26.15.1"
          },
          {
            "name": "Repomix Pack --compress (macOS)",
            "value": 1975,
            "range": "±291",
            "unit": "ms",
            "extra": "Median of 30 runs\nQ1: 1858ms, Q3: 2149ms\nAll times: 1740, 1762, 1771, 1791, 1797, 1805, 1831, 1858, 1864, 1884, 1888, 1909, 1915, 1921, 1948, 1975, 2024, 2048, 2061, 2091, 2106, 2132, 2149, 2184, 2217, 2244, 2247, 2434, 2443, 3097ms\nRunner: Apple M1 (Virtual) x3\nRuntime: node v26.15.1"
          },
          {
            "name": "Repomix Pack --style json (macOS)",
            "value": 584,
            "range": "±71",
            "unit": "ms",
            "extra": "Median of 30 runs\nQ1: 557ms, Q3: 628ms\nAll times: 484, 494, 499, 527, 527, 531, 542, 557, 558, 569, 571, 571, 577, 581, 584, 584, 586, 594, 594, 596, 597, 615, 628, 632, 633, 653, 655, 657, 677, 722ms\nRunner: Apple M1 (Virtual) x3\nRuntime: node v26.15.1"
          },
          {
            "name": "Repomix Pack [Bun] (macOS)",
            "value": 444,
            "range": "±83",
            "unit": "ms",
            "extra": "Median of 30 runs\nQ1: 412ms, Q3: 495ms\nAll times: 390, 391, 393, 400, 404, 405, 408, 412, 420, 428, 429, 436, 438, 440, 440, 444, 444, 452, 467, 477, 478, 487, 495, 496, 503, 543, 548, 565, 616, 727ms\nRunner: Apple M1 (Virtual) x3\nRuntime: bun 1.5.0\nBun/Node: 0.82 (Node median 542ms on the same runner)"
          },
          {
            "name": "Repomix Pack --compress [Bun] (macOS)",
            "value": 1722,
            "range": "±233",
            "unit": "ms",
            "extra": "Median of 30 runs\nQ1: 1645ms, Q3: 1878ms\nAll times: 1595, 1608, 1609, 1613, 1622, 1628, 1641, 1645, 1662, 1663, 1663, 1670, 1694, 1696, 1699, 1722, 1739, 1762, 1769, 1813, 1834, 1878, 1878, 1895, 1916, 1924, 1949, 2054, 2201, 2295ms\nRunner: Apple M1 (Virtual) x3\nRuntime: bun 1.5.0\nBun/Node: 0.87 (Node median 1975ms on the same runner)"
          },
          {
            "name": "Repomix Pack (Linux)",
            "value": 457,
            "range": "±11",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 452ms, Q3: 463ms\nAll times: 443, 446, 447, 448, 452, 452, 453, 454, 455, 456, 457, 458, 459, 459, 462, 463, 464, 466, 467, 471ms\nRunner: Intel(R) Xeon(R) 6975P-C x4\nRuntime: node v26.15.1"
          },
          {
            "name": "Repomix Pack --compress (Linux)",
            "value": 2251,
            "range": "±49",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 2230ms, Q3: 2279ms\nAll times: 2005, 2216, 2216, 2229, 2230, 2230, 2232, 2232, 2239, 2240, 2251, 2252, 2264, 2269, 2277, 2279, 2282, 2282, 2300, 2610ms\nRunner: Intel(R) Xeon(R) 6975P-C x4\nRuntime: node v26.15.1"
          },
          {
            "name": "Repomix Pack --style json (Linux)",
            "value": 483,
            "range": "±9",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 478ms, Q3: 487ms\nAll times: 471, 472, 475, 475, 477, 478, 478, 478, 481, 483, 483, 483, 484, 485, 486, 487, 491, 493, 502, 523ms\nRunner: Intel(R) Xeon(R) 6975P-C x4\nRuntime: node v26.15.1"
          },
          {
            "name": "Repomix Pack [Bun] (Linux)",
            "value": 409,
            "range": "±14",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 402ms, Q3: 416ms\nAll times: 395, 397, 398, 399, 401, 402, 405, 407, 408, 408, 409, 412, 413, 415, 415, 416, 416, 421, 421, 442ms\nRunner: Intel(R) Xeon(R) 6975P-C x4\nRuntime: bun 1.5.0\nBun/Node: 0.89 (Node median 457ms on the same runner)"
          },
          {
            "name": "Repomix Pack --compress [Bun] (Linux)",
            "value": 1693,
            "range": "±36",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 1675ms, Q3: 1711ms\nAll times: 1655, 1663, 1666, 1667, 1673, 1675, 1678, 1684, 1686, 1687, 1693, 1699, 1702, 1707, 1710, 1711, 1727, 1731, 1747, 2119ms\nRunner: Intel(R) Xeon(R) 6975P-C x4\nRuntime: bun 1.5.0\nBun/Node: 0.75 (Node median 2251ms on the same runner)"
          },
          {
            "name": "Repomix Pack (Windows)",
            "value": 599,
            "range": "±18",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 593ms, Q3: 611ms\nAll times: 574, 574, 579, 585, 592, 593, 595, 595, 596, 597, 599, 602, 605, 610, 610, 611, 615, 618, 623, 646ms\nRunner: AMD EPYC 9V45 96-Core Processor                 x4\nRuntime: node v26.15.1"
          },
          {
            "name": "Repomix Pack --compress (Windows)",
            "value": 2123,
            "range": "±89",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 2096ms, Q3: 2185ms\nAll times: 1957, 2046, 2084, 2090, 2092, 2096, 2100, 2102, 2118, 2119, 2123, 2132, 2138, 2141, 2158, 2185, 2223, 2230, 2246, 2831ms\nRunner: AMD EPYC 9V45 96-Core Processor                 x4\nRuntime: node v26.15.1"
          },
          {
            "name": "Repomix Pack --style json (Windows)",
            "value": 623,
            "range": "±22",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 608ms, Q3: 630ms\nAll times: 585, 593, 600, 606, 608, 608, 609, 612, 618, 619, 623, 623, 624, 626, 627, 630, 637, 638, 640, 641ms\nRunner: AMD EPYC 9V45 96-Core Processor                 x4\nRuntime: node v26.15.1"
          },
          {
            "name": "Repomix Pack [Bun] (Windows)",
            "value": 553,
            "range": "±12",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 547ms, Q3: 559ms\nAll times: 527, 532, 537, 538, 544, 547, 549, 549, 550, 551, 553, 554, 555, 558, 558, 559, 565, 566, 584, 595ms\nRunner: AMD EPYC 9V45 96-Core Processor                 x4\nRuntime: bun 1.5.0\nBun/Node: 0.92 (Node median 599ms on the same runner)"
          },
          {
            "name": "Repomix Pack --compress [Bun] (Windows)",
            "value": 1583,
            "range": "±49",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 1558ms, Q3: 1607ms\nAll times: 1479, 1494, 1525, 1531, 1544, 1558, 1564, 1565, 1579, 1580, 1583, 1591, 1592, 1597, 1600, 1607, 1654, 1725, 1806, 1888ms\nRunner: AMD EPYC 9V45 96-Core Processor                 x4\nRuntime: bun 1.5.0\nBun/Node: 0.75 (Node median 2123ms on the same runner)"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "koukun0120@gmail.com",
            "name": "Kazuki Yamada",
            "username": "yamadashy"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "f1ce6d620a39a2ebb32da9f0e325afeb96e05e2f",
          "message": "Merge pull request #2178 from yamadashy/yamadashy/feat-compress-kotlin-lua\n\nfeat(core): Support Kotlin and Lua in --compress",
          "timestamp": "2026-12-21T00:29:59+09:00",
          "tree_id": "be85c92a49acb16f3ac0ef4b50b641b8ce2fc19c",
          "url": "https://github.com/yamadashy/repomix/commit/f1ce6d620a39a2ebb32da9f0e325afeb96e05e2f"
        },
        "date": 1797780929004,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "Repomix Pack (macOS)",
            "value": 770,
            "range": "±295",
            "unit": "ms",
            "extra": "Median of 30 runs\nQ1: 590ms, Q3: 885ms\nAll times: 495, 545, 553, 579, 583, 585, 587, 590, 590, 685, 692, 714, 715, 735, 768, 770, 777, 780, 780, 847, 861, 867, 885, 907, 934, 964, 969, 1002, 1008, 1258ms\nRunner: Apple M1 (Virtual) x3\nRuntime: node v26.15.1"
          },
          {
            "name": "Repomix Pack --compress (macOS)",
            "value": 2758,
            "range": "±896",
            "unit": "ms",
            "extra": "Median of 30 runs\nQ1: 2333ms, Q3: 3229ms\nAll times: 2078, 2123, 2181, 2197, 2231, 2248, 2325, 2333, 2478, 2485, 2544, 2615, 2634, 2746, 2750, 2758, 2769, 2788, 2869, 3172, 3189, 3206, 3229, 3251, 3298, 3300, 3336, 3522, 3624, 4363ms\nRunner: Apple M1 (Virtual) x3\nRuntime: node v26.15.1"
          },
          {
            "name": "Repomix Pack --style json (macOS)",
            "value": 788,
            "range": "±204",
            "unit": "ms",
            "extra": "Median of 30 runs\nQ1: 696ms, Q3: 900ms\nAll times: 620, 624, 659, 661, 669, 692, 695, 696, 706, 713, 733, 733, 761, 763, 776, 788, 793, 797, 798, 810, 814, 866, 900, 933, 955, 985, 1000, 1045, 1071, 1073ms\nRunner: Apple M1 (Virtual) x3\nRuntime: node v26.15.1"
          },
          {
            "name": "Repomix Pack [Bun] (macOS)",
            "value": 609,
            "range": "±182",
            "unit": "ms",
            "extra": "Median of 30 runs\nQ1: 507ms, Q3: 689ms\nAll times: 435, 483, 485, 485, 493, 499, 507, 507, 514, 540, 555, 557, 560, 576, 580, 609, 614, 618, 624, 641, 675, 688, 689, 730, 734, 735, 764, 803, 815, 964ms\nRunner: Apple M1 (Virtual) x3\nRuntime: bun 1.5.0\nBun/Node: 0.79 (Node median 770ms on the same runner)"
          },
          {
            "name": "Repomix Pack --compress [Bun] (macOS)",
            "value": 2142,
            "range": "±735",
            "unit": "ms",
            "extra": "Median of 30 runs\nQ1: 1989ms, Q3: 2724ms\nAll times: 1688, 1694, 1851, 1886, 1930, 1940, 1962, 1989, 2000, 2017, 2042, 2059, 2121, 2138, 2139, 2142, 2176, 2228, 2318, 2360, 2382, 2532, 2724, 2799, 2823, 2976, 2994, 3070, 3179, 3369ms\nRunner: Apple M1 (Virtual) x3\nRuntime: bun 1.5.0\nBun/Node: 0.78 (Node median 2758ms on the same runner)"
          },
          {
            "name": "Repomix Pack (Linux)",
            "value": 701,
            "range": "±27",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 697ms, Q3: 724ms\nAll times: 689, 693, 695, 696, 697, 697, 697, 698, 699, 701, 701, 706, 712, 717, 720, 724, 725, 726, 735, 783ms\nRunner: AMD EPYC 7763 64-Core Processor x4\nRuntime: node v26.15.1"
          },
          {
            "name": "Repomix Pack --compress (Linux)",
            "value": 3372,
            "range": "±74",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 3332ms, Q3: 3406ms\nAll times: 3305, 3319, 3325, 3328, 3330, 3332, 3353, 3366, 3366, 3367, 3372, 3379, 3392, 3396, 3404, 3406, 3417, 3462, 3667, 3757ms\nRunner: AMD EPYC 7763 64-Core Processor x4\nRuntime: node v26.15.1"
          },
          {
            "name": "Repomix Pack --style json (Linux)",
            "value": 736,
            "range": "±15",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 728ms, Q3: 743ms\nAll times: 718, 721, 723, 726, 728, 728, 732, 732, 734, 734, 736, 737, 738, 740, 740, 743, 746, 747, 755, 832ms\nRunner: AMD EPYC 7763 64-Core Processor x4\nRuntime: node v26.15.1"
          },
          {
            "name": "Repomix Pack [Bun] (Linux)",
            "value": 583,
            "range": "±19",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 576ms, Q3: 595ms\nAll times: 560, 571, 573, 575, 575, 576, 577, 579, 582, 582, 583, 588, 588, 589, 591, 595, 596, 598, 602, 650ms\nRunner: AMD EPYC 7763 64-Core Processor x4\nRuntime: bun 1.5.0\nBun/Node: 0.83 (Node median 701ms on the same runner)"
          },
          {
            "name": "Repomix Pack --compress [Bun] (Linux)",
            "value": 2382,
            "range": "±59",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 2353ms, Q3: 2412ms\nAll times: 2109, 2147, 2155, 2168, 2317, 2353, 2359, 2366, 2379, 2381, 2382, 2395, 2398, 2401, 2405, 2412, 2442, 2557, 2707, 2919ms\nRunner: AMD EPYC 7763 64-Core Processor x4\nRuntime: bun 1.5.0\nBun/Node: 0.71 (Node median 3372ms on the same runner)"
          },
          {
            "name": "Repomix Pack (Windows)",
            "value": 750,
            "range": "±25",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 742ms, Q3: 767ms\nAll times: 725, 732, 733, 738, 742, 742, 742, 744, 747, 749, 750, 750, 754, 756, 757, 767, 767, 784, 826, 871ms\nRunner: AMD EPYC 9V74 80-Core Processor                 x4\nRuntime: node v26.15.1"
          },
          {
            "name": "Repomix Pack --compress (Windows)",
            "value": 2853,
            "range": "±33",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 2832ms, Q3: 2865ms\nAll times: 2787, 2806, 2810, 2813, 2823, 2832, 2834, 2835, 2846, 2850, 2853, 2855, 2856, 2856, 2857, 2865, 2865, 2866, 3043, 6819ms\nRunner: AMD EPYC 9V74 80-Core Processor                 x4\nRuntime: node v26.15.1"
          },
          {
            "name": "Repomix Pack --style json (Windows)",
            "value": 768,
            "range": "±16",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 760ms, Q3: 776ms\nAll times: 742, 757, 757, 759, 760, 760, 760, 761, 766, 767, 768, 771, 773, 774, 775, 776, 779, 786, 786, 787ms\nRunner: AMD EPYC 9V74 80-Core Processor                 x4\nRuntime: node v26.15.1"
          },
          {
            "name": "Repomix Pack [Bun] (Windows)",
            "value": 685,
            "range": "±9",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 678ms, Q3: 687ms\nAll times: 668, 669, 673, 674, 677, 678, 680, 681, 683, 684, 685, 686, 686, 686, 687, 687, 691, 692, 692, 707ms\nRunner: AMD EPYC 9V74 80-Core Processor                 x4\nRuntime: bun 1.5.0\nBun/Node: 0.91 (Node median 750ms on the same runner)"
          },
          {
            "name": "Repomix Pack --compress [Bun] (Windows)",
            "value": 2072,
            "range": "±48",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 2052ms, Q3: 2100ms\nAll times: 1864, 1894, 1906, 1918, 2043, 2052, 2061, 2064, 2064, 2070, 2072, 2074, 2076, 2086, 2095, 2100, 2100, 2116, 2122, 2156ms\nRunner: AMD EPYC 9V74 80-Core Processor                 x4\nRuntime: bun 1.5.0\nBun/Node: 0.73 (Node median 2853ms on the same runner)"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "koukun0120@gmail.com",
            "name": "Kazuki Yamada",
            "username": "yamadashy"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "546f9c500fc824bb44191d576ee278e51895ab7a",
          "message": "fix(core): Strip JS and TS comments with the strip-comments js-scanner (#2160)\n\n* fix(core): Strip JS and TS comments with the strip-comments js-scanner\n\nThe shared regex-based `javascript` profile read `//` and `/*` after an empty\nstring, or inside regex literals, template literals and JSX text, as\ncomments, cutting the rest of the line or deleting whole lines under\n--remove-comments. Route .js/.jsx/.mjs/.cjs/.ts/.mts/.cts/.tsx and the\n<script> of Vue and Svelte files to the opt-in `js-scanner` added in\n@repomix/strip-comments 2.5.0 (2.5.1 fixes CRLF handling).\n\nintent(remove-comments): fix #2044, where `'https://example.com'` became `'https:` and regex literals swallowed code\ndecision(js-scanner-scope): only JS-family extensions and SFC scripts use js-scanner; every other language keeps the shared regex profile\ndecision(jsx-flag): jsx off for .ts/.mts/.cts and lang=\"ts\" scripts so `<T>value` stays a type assertion; on for everything else\nrejected(tree-sitter): stripping comments via tree-sitter, out of scope per owner\nconstraint(strip-comments): needs 2.5.1, since 2.5.0 treated a backslash before CRLF inside a regex literal differently from LF and failed the CRLF property test\nlearned(npm-cooldown): min-release-age only blocks resolving a new version; npm ci from the lockfile installs a fresh release without an exclusion\n\nCo-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>\n\n* fix(core): Route .mjsx and .mtsx to js-scanner and read only the real lang attribute\n\nintent(remove-comments): address review on #2160; .mjsx/.mtsx still cut code as in #2044\ndecision(js-scanner-scope): .mjsx and .mtsx join the JS family with jsx on, matching .jsx/.tsx and the tree-sitter language map\ndecision(jsx-flag): Svelte lang=\"typescript\" turns jsx off like lang=\"ts\"\ndecision(lang-attr): a lookbehind stops data-lang and similar names from matching the lang attribute\n\nCo-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>\n\n* fix(core): Read the SFC lang attribute by walking whole attributes\n\nintent(remove-comments): address review on #2160; a `lang=` inside another attribute's quoted value still picked the JSX mode\ndecision(lang-attr): parse name/value pairs of the opening tag instead of a lookbehind regex, so quoted values of other attributes are skipped\n\nCo-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>\n\n* fix(deps): Bump @repomix/strip-comments to 2.5.2\n\n2.5.2 fixes the js-scanner issues raised in review on #2160: code after\na divided object literal (`{} / 2`) was dropped, a later `</Table>` tag\nleft a TSX generic arrow in JSX mode, and generics without a closing tag\nscanned quadratically.\n\nintent(remove-comments): close the review blockers on #2160 before merge\ndecision(regression-tests): cover the `{} / 2` code loss for .js/.ts/.tsx and the TSX generic plus `</Table>` case through getFileManipulator\nlearned(npm-cooldown): #2159 exempts the package in .npmrc, so 2.5.2 installed without a CLI flag\n\nCo-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>\n\n* fix(core): Pass the typescript option to js-scanner and bump strip-comments to 2.5.3\n\nstrip-comments 2.5.3 keeps code after dividing a function expression,\nreads `=>` inside JSX type arguments, and handles a generic arrow next to\na JSX tag of the same name. It also adds a `typescript` option to\njs-scanner, which defaults to `!jsx` and so was wrong for .tsx.\n\nintent(remove-comments): close the scanner bugs found in the codex review of #2160 and apply TypeScript-only readings to every TypeScript source\ndecision(typescript-flag): typescript true for .ts/.mts/.cts/.tsx/.mtsx and for SFC scripts with lang ts, typescript or tsx; false for .js/.jsx/.mjs/.cjs/.mjsx and plain scripts; jsx unchanged\nlearned(js-scanner): `f<T>/x` is type arguments plus a division in TypeScript but a comparison plus a regex in JavaScript, so .tsx needs typescript set explicitly\n\nCo-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>\n\n* fix(deps): Bump @repomix/strip-comments to 2.5.4\n\n2.5.4 reads `await` and `yield` used as identifiers in sloppy-mode\nscripts, so a division after them no longer starts a regex that ran into\na later `/*` and dropped the rest of the line.\n\nintent(remove-comments): fix the code loss CodeRabbit reported on #2160 before merging, per owner\ndecision(regression-tests): cover both the await and the yield variant in .cjs through getFileManipulator\nconstraint(strip-comments): fixed upstream; repomix does not patch around scanner bugs\n\nCo-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>\n\n* test(core): Update remove-comments goldens for the js-scanner\n\nThe JS and TS goldens from #2176 recorded the regex profile's #2044\ntruncation. With js-scanner they keep the code and strip the real\ncomments.\n\nintent(remove-comments): regenerate goldens after merging #2176 into #2160, reviewing each diff against its input\ndecision(goldens): every changed fixture keeps code that was cut or strips a comment that was missed; Vue, Svelte, .mjsx, .mtsx and the endpoint.ts golden are unchanged\n\nCo-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>\n\n* test(core): Describe known-2044 goldens as regression cases\n\nintent(goldens): adopt the review suggestion on #2160 so the header no longer points at an in-flight PR\ndecision(goldens): keep the known-2044-* names and the rule to review every .expected diff against its input\n\nCo-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>\n\n* test(core): Make the .js routing case fail when read as TypeScript\n\nintent(remove-comments): address the final Codex review of #2160; the `a<b>/re/` case passed with typescript true or false, so it did not guard the .js routing\ndecision(routing-test): use `a<b>/[//]/.test(s)`, which a TypeScript reading cuts at `/[` and a JavaScript reading keeps\n\nCo-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>\n\n* fix(deps): Bump @repomix/strip-comments to 2.5.5\n\n2.5.5 reads type arguments after a computed member (`arr[0]<T> / 2`),\ntreats an assigned `await` in a script as an identifier, and keeps a\nspace where a removed block comment separated two words.\n\nintent(remove-comments): close the scanner issues found in the final Codex review of #2160 before merge\ndecision(regression-tests): cover each case through getFileManipulator, including `typeof/* note */value` inside a template expression\nlearned(goldens): no .expected file changed with 2.5.5\n\nCo-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>\n\n* test(core): Cover typescript routing for every JS and TS extension\n\nintent(remove-comments): address the Codex review of #2160 after 2.5.5; .mts, .cts, .mtsx, .mjs, .cjs and .mjsx had no test that failed when their typescript flag was inverted\ndecision(routing-test): run the `f<T>/x` input for every TS extension and the `a<b>/[//]/` input for every JS extension; flipping the flag for any of the six fails the test\n\nCo-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>\n\n* fix(deps): Bump @repomix/strip-comments to 2.5.6\n\n2.5.6 reads a generic call signature inside a TSX interface as types,\nnot JSX, and treats `/` after an arrow body that is a function or class\nexpression as division.\n\nintent(remove-comments): close the scanner issues from the Codex review of #2160 on 2.5.5\ndecision(regression-tests): cover the TSX interface case and both arrow-body variants through getFileManipulator\nlearned(goldens): no .expected file changed with 2.5.6\n\nCo-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>\n\n* test(core): Check typescript routing for SFC scripts with lang ts\n\nintent(remove-comments): address the Codex review of #2160 on 2.5.6; the Svelte lang=\"typescript\" and lang=\"ts\" cases still passed with typescript off\ndecision(routing-test): add an `f<T>/x` line to those cases, which keeps its comment unless the script is read as TypeScript\n\nCo-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>\n\n* fix(deps): Bump @repomix/strip-comments to 2.5.7\n\n2.5.7 keeps code after a division that follows TypeScript type arguments\nwith generic function types or numeric literal types, tracks async scopes\nafter concise arrows and through typed generic arrows, and keeps\nHTML-like comment lines in scripts.\n\nintent(remove-comments): close the last Codex finding on #2160 and pick up the scanner fixes from the full 2.5.7 review\ndecision(regression-tests): cover the `value as Size<...> / 2` cases in .ts, awaited regexes in .js, .ts and .tsx, and a `<!--` line in .js through getFileManipulator\nlearned(goldens): no .expected file changed with 2.5.7\n\nCo-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>\n\n* fix(deps): Bump @repomix/strip-comments to 2.5.8\n\n2.5.8 keeps `//` after a URL scheme, so JSX text after a function with a\n`Promise<JSX.Element>` return type is no longer cut, and keeps a comment\nwhen another reading of the line could make it part of a regex, which\nstops code loss after shapes such as `a<(f)()> /[//]/`.\n\nintent(remove-comments): take the 2.5.8 scanner fixes into #2160\ndecision(routing-tests): the old TS discriminator `f<T>/x; // comment` now keeps its comment in both readings, so the 9 routing cases use `f<T>/x; const g = 'a/*b'; // comment`, which still strips only under a TypeScript reading; flipping typescript for each extension, or typescript/jsx for SFC scripts, fails its case\ndecision(trade-off-test): document that a comment after `f<T>/x` in .ts is kept while code stays intact, the trade-off named in the 2.5.8 release notes\nlearned(self-pack): packing this repository with --remove-comments gives byte-identical output on 2.5.7 and 2.5.8\n\nCo-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>\n\n* test(core): Cover the jsx option for every JS-family extension\n\nintent(remove-comments): address the Codex review of #2160; flipping jsx for .js, .mjs, .cjs, .mts or .cts did not fail any test, and one comment still described the 2.5.7 behavior\ndecision(jsx-tests): run the JSX-text URL case for .js, .mjs and .cjs and for a plain Vue <script>, and the `<string>b` assertion case for .mts and .cts; flipping jsx for each of the five extensions now fails its case\ndecision(routing-comment): with 2.5.8 a wrong-language reading keeps `// comment` for both inputs, so the comment says that instead of the old cut at `/[`\n\nCo-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>\n\n---------\n\nCo-authored-by: Claude Opus 5.5 <noreply@anthropic.com>",
          "timestamp": "2026-12-25T00:24:24+09:00",
          "tree_id": "b4c388dbbb80da5f5914bd7e8793d37625eaa1aa",
          "url": "https://github.com/yamadashy/repomix/commit/546f9c500fc824bb44191d576ee278e51895ab7a"
        },
        "date": 1798126176719,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "Repomix Pack (macOS)",
            "value": 756,
            "range": "±129",
            "unit": "ms",
            "extra": "Median of 30 runs\nQ1: 687ms, Q3: 816ms\nAll times: 537, 594, 614, 628, 644, 657, 666, 687, 698, 706, 720, 735, 738, 738, 747, 756, 756, 778, 781, 783, 784, 812, 816, 842, 865, 904, 964, 982, 1252, 1262ms\nRunner: Apple M1 (Virtual) x3\nRuntime: node v26.15.1"
          },
          {
            "name": "Repomix Pack --compress (macOS)",
            "value": 2644,
            "range": "±446",
            "unit": "ms",
            "extra": "Median of 30 runs\nQ1: 2501ms, Q3: 2947ms\nAll times: 2264, 2358, 2396, 2404, 2439, 2445, 2480, 2501, 2510, 2568, 2570, 2602, 2603, 2615, 2621, 2644, 2728, 2807, 2843, 2869, 2899, 2902, 2947, 2974, 3030, 3153, 3155, 3316, 3358, 3628ms\nRunner: Apple M1 (Virtual) x3\nRuntime: node v26.15.1"
          },
          {
            "name": "Repomix Pack --style json (macOS)",
            "value": 781,
            "range": "±137",
            "unit": "ms",
            "extra": "Median of 30 runs\nQ1: 704ms, Q3: 841ms\nAll times: 606, 650, 671, 671, 675, 698, 702, 704, 708, 708, 712, 728, 740, 769, 776, 781, 783, 785, 789, 791, 797, 816, 841, 859, 862, 905, 917, 923, 942, 1081ms\nRunner: Apple M1 (Virtual) x3\nRuntime: node v26.15.1"
          },
          {
            "name": "Repomix Pack [Bun] (macOS)",
            "value": 601,
            "range": "±105",
            "unit": "ms",
            "extra": "Median of 30 runs\nQ1: 547ms, Q3: 652ms\nAll times: 495, 505, 519, 528, 535, 540, 542, 547, 555, 566, 569, 573, 586, 592, 601, 601, 608, 612, 616, 630, 641, 641, 652, 675, 678, 725, 726, 789, 851, 857ms\nRunner: Apple M1 (Virtual) x3\nRuntime: bun 1.5.0\nBun/Node: 0.79 (Node median 756ms on the same runner)"
          },
          {
            "name": "Repomix Pack --compress [Bun] (macOS)",
            "value": 2211,
            "range": "±498",
            "unit": "ms",
            "extra": "Median of 30 runs\nQ1: 2043ms, Q3: 2541ms\nAll times: 1861, 1869, 1879, 1942, 2021, 2024, 2031, 2043, 2059, 2075, 2088, 2123, 2143, 2177, 2203, 2211, 2275, 2316, 2381, 2412, 2434, 2475, 2541, 2561, 2589, 2624, 2873, 2918, 3178, 3443ms\nRunner: Apple M1 (Virtual) x3\nRuntime: bun 1.5.0\nBun/Node: 0.84 (Node median 2644ms on the same runner)"
          },
          {
            "name": "Repomix Pack (Linux)",
            "value": 525,
            "range": "±8",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 520ms, Q3: 528ms\nAll times: 516, 516, 517, 517, 520, 520, 521, 523, 524, 525, 525, 525, 525, 526, 526, 528, 528, 529, 535, 545ms\nRunner: INTEL(R) XEON(R) PLATINUM 8573C x4\nRuntime: node v26.15.1"
          },
          {
            "name": "Repomix Pack --compress (Linux)",
            "value": 2655,
            "range": "±44",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 2633ms, Q3: 2677ms\nAll times: 2437, 2531, 2544, 2618, 2631, 2633, 2636, 2644, 2647, 2649, 2655, 2659, 2667, 2667, 2668, 2677, 2680, 2684, 2688, 2733ms\nRunner: INTEL(R) XEON(R) PLATINUM 8573C x4\nRuntime: node v26.15.1"
          },
          {
            "name": "Repomix Pack --style json (Linux)",
            "value": 550,
            "range": "±10",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 547ms, Q3: 557ms\nAll times: 541, 543, 546, 546, 547, 547, 547, 547, 548, 550, 550, 551, 552, 556, 556, 557, 557, 558, 561, 566ms\nRunner: INTEL(R) XEON(R) PLATINUM 8573C x4\nRuntime: node v26.15.1"
          },
          {
            "name": "Repomix Pack [Bun] (Linux)",
            "value": 459,
            "range": "±7",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 457ms, Q3: 464ms\nAll times: 449, 452, 455, 455, 456, 457, 458, 458, 459, 459, 459, 460, 462, 463, 464, 464, 469, 470, 471, 488ms\nRunner: INTEL(R) XEON(R) PLATINUM 8573C x4\nRuntime: bun 1.5.0\nBun/Node: 0.87 (Node median 525ms on the same runner)"
          },
          {
            "name": "Repomix Pack --compress [Bun] (Linux)",
            "value": 1998,
            "range": "±164",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 1838ms, Q3: 2002ms\nAll times: 1757, 1818, 1819, 1821, 1827, 1838, 1981, 1986, 1992, 1993, 1998, 1999, 2000, 2000, 2000, 2002, 2007, 2018, 2020, 2075ms\nRunner: INTEL(R) XEON(R) PLATINUM 8573C x4\nRuntime: bun 1.5.0\nBun/Node: 0.75 (Node median 2655ms on the same runner)"
          },
          {
            "name": "Repomix Pack (Windows)",
            "value": 956,
            "range": "±16",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 953ms, Q3: 969ms\nAll times: 943, 946, 947, 948, 948, 953, 953, 953, 954, 955, 956, 959, 962, 964, 966, 969, 972, 980, 990, 998ms\nRunner: AMD EPYC 7763 64-Core Processor                 x4\nRuntime: node v26.15.1"
          },
          {
            "name": "Repomix Pack --compress (Windows)",
            "value": 3733,
            "range": "±124",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 3702ms, Q3: 3826ms\nAll times: 3672, 3683, 3695, 3697, 3699, 3702, 3706, 3710, 3716, 3732, 3733, 3740, 3743, 3753, 3766, 3826, 3858, 3900, 4186, 4288ms\nRunner: AMD EPYC 7763 64-Core Processor                 x4\nRuntime: node v26.15.1"
          },
          {
            "name": "Repomix Pack --style json (Windows)",
            "value": 979,
            "range": "±26",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 973ms, Q3: 999ms\nAll times: 947, 963, 969, 971, 972, 973, 975, 975, 976, 979, 979, 981, 986, 986, 997, 999, 1014, 1026, 1028, 1090ms\nRunner: AMD EPYC 7763 64-Core Processor                 x4\nRuntime: node v26.15.1"
          },
          {
            "name": "Repomix Pack [Bun] (Windows)",
            "value": 868,
            "range": "±18",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 858ms, Q3: 876ms\nAll times: 847, 848, 853, 855, 856, 858, 858, 861, 864, 868, 868, 870, 871, 875, 875, 876, 876, 877, 877, 953ms\nRunner: AMD EPYC 7763 64-Core Processor                 x4\nRuntime: bun 1.5.0\nBun/Node: 0.91 (Node median 956ms on the same runner)"
          },
          {
            "name": "Repomix Pack --compress [Bun] (Windows)",
            "value": 2717,
            "range": "±80",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 2698ms, Q3: 2778ms\nAll times: 2475, 2489, 2502, 2580, 2692, 2698, 2701, 2704, 2705, 2714, 2717, 2732, 2740, 2748, 2759, 2778, 2789, 2841, 2909, 3288ms\nRunner: AMD EPYC 7763 64-Core Processor                 x4\nRuntime: bun 1.5.0\nBun/Node: 0.73 (Node median 3733ms on the same runner)"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "koukun0120@gmail.com",
            "name": "Kazuki Yamada",
            "username": "yamadashy"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "786cc3eafdbbee842198f46ef7069dcbb100c630",
          "message": "Merge pull request #2187 from yamadashy/renovate/github-actions-non-major-dependencies\n\nchore(deps): update github-actions non-major dependencies",
          "timestamp": "2026-12-26T13:02:27+09:00",
          "tree_id": "65faf763c081b1cfbc317729648f56761f89f1ef",
          "url": "https://github.com/yamadashy/repomix/commit/786cc3eafdbbee842198f46ef7069dcbb100c630"
        },
        "date": 1798258086127,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "Repomix Pack (macOS)",
            "value": 826,
            "range": "±299",
            "unit": "ms",
            "extra": "Median of 30 runs\nQ1: 612ms, Q3: 911ms\nAll times: 481, 507, 513, 571, 593, 597, 599, 612, 621, 664, 702, 712, 716, 774, 783, 826, 842, 844, 848, 860, 899, 906, 911, 912, 969, 977, 1001, 1031, 1176, 1227ms\nRunner: Apple M1 (Virtual) x3\nRuntime: node v26.15.1"
          },
          {
            "name": "Repomix Pack --compress (macOS)",
            "value": 2672,
            "range": "±785",
            "unit": "ms",
            "extra": "Median of 30 runs\nQ1: 2328ms, Q3: 3113ms\nAll times: 1900, 1916, 2085, 2108, 2162, 2227, 2287, 2328, 2347, 2427, 2440, 2485, 2489, 2593, 2639, 2672, 2752, 2820, 2960, 3002, 3101, 3109, 3113, 3215, 3220, 3243, 3438, 3447, 3499, 4684ms\nRunner: Apple M1 (Virtual) x3\nRuntime: node v26.15.1"
          },
          {
            "name": "Repomix Pack --style json (macOS)",
            "value": 789,
            "range": "±284",
            "unit": "ms",
            "extra": "Median of 30 runs\nQ1: 654ms, Q3: 938ms\nAll times: 526, 529, 606, 613, 620, 638, 644, 654, 662, 668, 674, 703, 720, 771, 774, 789, 790, 791, 832, 877, 911, 933, 938, 970, 1000, 1016, 1044, 1115, 1148, 1483ms\nRunner: Apple M1 (Virtual) x3\nRuntime: node v26.15.1"
          },
          {
            "name": "Repomix Pack [Bun] (macOS)",
            "value": 661,
            "range": "±257",
            "unit": "ms",
            "extra": "Median of 30 runs\nQ1: 518ms, Q3: 775ms\nAll times: 409, 459, 471, 485, 491, 495, 503, 518, 526, 539, 542, 557, 633, 641, 653, 661, 698, 705, 706, 732, 744, 754, 775, 784, 798, 812, 832, 835, 885, 933ms\nRunner: Apple M1 (Virtual) x3\nRuntime: bun 1.5.0\nBun/Node: 0.80 (Node median 826ms on the same runner)"
          },
          {
            "name": "Repomix Pack --compress [Bun] (macOS)",
            "value": 2502,
            "range": "±801",
            "unit": "ms",
            "extra": "Median of 30 runs\nQ1: 1933ms, Q3: 2734ms\nAll times: 1709, 1713, 1764, 1844, 1882, 1904, 1919, 1933, 1951, 1953, 2028, 2139, 2220, 2245, 2442, 2502, 2503, 2590, 2614, 2625, 2666, 2734, 2734, 2734, 2888, 2896, 2999, 3093, 3114, 3155ms\nRunner: Apple M1 (Virtual) x3\nRuntime: bun 1.5.0\nBun/Node: 0.94 (Node median 2672ms on the same runner)"
          },
          {
            "name": "Repomix Pack (Linux)",
            "value": 705,
            "range": "±24",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 696ms, Q3: 720ms\nAll times: 687, 691, 692, 693, 694, 696, 699, 703, 705, 705, 705, 709, 709, 710, 712, 720, 722, 727, 729, 817ms\nRunner: AMD EPYC 7763 64-Core Processor x4\nRuntime: node v26.15.1"
          },
          {
            "name": "Repomix Pack --compress (Linux)",
            "value": 3375,
            "range": "±57",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 3350ms, Q3: 3407ms\nAll times: 3067, 3320, 3323, 3340, 3344, 3350, 3350, 3353, 3357, 3359, 3375, 3376, 3376, 3389, 3391, 3407, 3412, 3413, 3429, 3713ms\nRunner: AMD EPYC 7763 64-Core Processor x4\nRuntime: node v26.15.1"
          },
          {
            "name": "Repomix Pack --style json (Linux)",
            "value": 742,
            "range": "±10",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 735ms, Q3: 745ms\nAll times: 720, 721, 733, 733, 734, 735, 736, 737, 737, 737, 742, 743, 743, 743, 745, 745, 749, 749, 750, 750ms\nRunner: AMD EPYC 7763 64-Core Processor x4\nRuntime: node v26.15.1"
          },
          {
            "name": "Repomix Pack [Bun] (Linux)",
            "value": 585,
            "range": "±10",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 577ms, Q3: 587ms\nAll times: 562, 563, 565, 570, 574, 577, 577, 577, 580, 583, 585, 585, 585, 585, 587, 587, 588, 593, 596, 609ms\nRunner: AMD EPYC 7763 64-Core Processor x4\nRuntime: bun 1.5.0\nBun/Node: 0.83 (Node median 705ms on the same runner)"
          },
          {
            "name": "Repomix Pack --compress [Bun] (Linux)",
            "value": 2357,
            "range": "±253",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 2147ms, Q3: 2400ms\nAll times: 2076, 2087, 2087, 2120, 2126, 2147, 2212, 2316, 2341, 2350, 2357, 2360, 2387, 2388, 2390, 2400, 2401, 2422, 2425, 2520ms\nRunner: AMD EPYC 7763 64-Core Processor x4\nRuntime: bun 1.5.0\nBun/Node: 0.70 (Node median 3375ms on the same runner)"
          },
          {
            "name": "Repomix Pack (Windows)",
            "value": 812,
            "range": "±25",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 806ms, Q3: 831ms\nAll times: 791, 792, 794, 798, 801, 806, 807, 810, 810, 811, 812, 814, 817, 817, 823, 831, 833, 835, 837, 845ms\nRunner: AMD EPYC 9V74 80-Core Processor                 x4\nRuntime: node v26.15.1"
          },
          {
            "name": "Repomix Pack --compress (Windows)",
            "value": 2949,
            "range": "±41",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 2931ms, Q3: 2972ms\nAll times: 2913, 2913, 2915, 2926, 2929, 2931, 2933, 2944, 2946, 2946, 2949, 2957, 2959, 2960, 2967, 2972, 2981, 2989, 2993, 3057ms\nRunner: AMD EPYC 9V74 80-Core Processor                 x4\nRuntime: node v26.15.1"
          },
          {
            "name": "Repomix Pack --style json (Windows)",
            "value": 830,
            "range": "±25",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 819ms, Q3: 844ms\nAll times: 802, 808, 809, 815, 815, 819, 819, 821, 825, 828, 830, 832, 833, 835, 841, 844, 849, 851, 861, 865ms\nRunner: AMD EPYC 9V74 80-Core Processor                 x4\nRuntime: node v26.15.1"
          },
          {
            "name": "Repomix Pack [Bun] (Windows)",
            "value": 740,
            "range": "±16",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 733ms, Q3: 749ms\nAll times: 730, 731, 732, 732, 733, 733, 734, 735, 736, 740, 740, 741, 743, 745, 746, 749, 753, 754, 756, 758ms\nRunner: AMD EPYC 9V74 80-Core Processor                 x4\nRuntime: bun 1.5.0\nBun/Node: 0.91 (Node median 812ms on the same runner)"
          },
          {
            "name": "Repomix Pack --compress [Bun] (Windows)",
            "value": 2024,
            "range": "±220",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 1964ms, Q3: 2184ms\nAll times: 1920, 1941, 1942, 1960, 1961, 1964, 1978, 1992, 2003, 2010, 2024, 2028, 2100, 2142, 2154, 2184, 2191, 2201, 2216, 2258ms\nRunner: AMD EPYC 9V74 80-Core Processor                 x4\nRuntime: bun 1.5.0\nBun/Node: 0.69 (Node median 2949ms on the same runner)"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "koukun0120@gmail.com",
            "name": "Kazuki Yamada",
            "username": "yamadashy"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "de4c6e8a8002bd962ff605733a931e4c0387f614",
          "message": "Merge pull request #2191 from yamadashy/renovate/root-non-major-dependencies\n\nfix(deps): update root non-major dependencies",
          "timestamp": "2026-12-26T13:03:09+09:00",
          "tree_id": "c96267bbdf509d80773ba78f6e29171f44f3102f",
          "url": "https://github.com/yamadashy/repomix/commit/de4c6e8a8002bd962ff605733a931e4c0387f614"
        },
        "date": 1798258375583,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "Repomix Pack (macOS)",
            "value": 701,
            "range": "±153",
            "unit": "ms",
            "extra": "Median of 30 runs\nQ1: 586ms, Q3: 739ms\nAll times: 502, 517, 522, 527, 556, 561, 563, 586, 592, 603, 636, 640, 647, 647, 657, 701, 705, 708, 709, 714, 718, 736, 739, 784, 784, 890, 931, 961, 978, 1006ms\nRunner: Apple M1 (Virtual) x3\nRuntime: node v26.15.1"
          },
          {
            "name": "Repomix Pack --compress (macOS)",
            "value": 2568,
            "range": "±905",
            "unit": "ms",
            "extra": "Median of 30 runs\nQ1: 2171ms, Q3: 3076ms\nAll times: 1803, 1999, 2012, 2035, 2092, 2133, 2140, 2171, 2217, 2320, 2347, 2485, 2506, 2545, 2553, 2568, 2573, 2604, 2645, 2696, 2831, 2887, 3076, 3114, 3213, 3246, 3445, 3456, 3754, 4091ms\nRunner: Apple M1 (Virtual) x3\nRuntime: node v26.15.1"
          },
          {
            "name": "Repomix Pack --style json (macOS)",
            "value": 731,
            "range": "±213",
            "unit": "ms",
            "extra": "Median of 30 runs\nQ1: 639ms, Q3: 852ms\nAll times: 540, 544, 557, 560, 562, 575, 587, 639, 639, 657, 658, 671, 717, 719, 727, 731, 733, 739, 758, 773, 827, 841, 852, 863, 899, 1011, 1046, 1111, 1127, 1169ms\nRunner: Apple M1 (Virtual) x3\nRuntime: node v26.15.1"
          },
          {
            "name": "Repomix Pack [Bun] (macOS)",
            "value": 552,
            "range": "±86",
            "unit": "ms",
            "extra": "Median of 30 runs\nQ1: 503ms, Q3: 589ms\nAll times: 385, 429, 454, 474, 477, 486, 486, 503, 507, 507, 508, 522, 536, 536, 545, 552, 554, 560, 561, 569, 570, 576, 589, 607, 618, 679, 745, 829, 850, 943ms\nRunner: Apple M1 (Virtual) x3\nRuntime: bun 1.5.0\nBun/Node: 0.79 (Node median 701ms on the same runner)"
          },
          {
            "name": "Repomix Pack --compress [Bun] (macOS)",
            "value": 2137,
            "range": "±460",
            "unit": "ms",
            "extra": "Median of 30 runs\nQ1: 1877ms, Q3: 2337ms\nAll times: 1708, 1727, 1733, 1761, 1810, 1813, 1837, 1877, 1950, 1951, 1994, 2015, 2015, 2034, 2095, 2137, 2166, 2172, 2265, 2274, 2285, 2311, 2337, 2344, 2355, 2357, 2580, 2747, 2798, 3248ms\nRunner: Apple M1 (Virtual) x3\nRuntime: bun 1.5.0\nBun/Node: 0.83 (Node median 2568ms on the same runner)"
          },
          {
            "name": "Repomix Pack (Linux)",
            "value": 689,
            "range": "±14",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 683ms, Q3: 697ms\nAll times: 678, 681, 682, 683, 683, 683, 684, 686, 688, 689, 689, 691, 692, 694, 695, 697, 699, 701, 701, 702ms\nRunner: AMD EPYC 7763 64-Core Processor x4\nRuntime: node v26.15.1"
          },
          {
            "name": "Repomix Pack --compress (Linux)",
            "value": 3349,
            "range": "±62",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 3312ms, Q3: 3374ms\nAll times: 2983, 3027, 3278, 3295, 3307, 3312, 3315, 3322, 3323, 3333, 3349, 3349, 3349, 3352, 3365, 3374, 3384, 3422, 3528, 3790ms\nRunner: AMD EPYC 7763 64-Core Processor x4\nRuntime: node v26.15.1"
          },
          {
            "name": "Repomix Pack --style json (Linux)",
            "value": 718,
            "range": "±17",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 714ms, Q3: 731ms\nAll times: 712, 712, 714, 714, 714, 714, 715, 715, 715, 717, 718, 722, 724, 728, 728, 731, 731, 734, 737, 742ms\nRunner: AMD EPYC 7763 64-Core Processor x4\nRuntime: node v26.15.1"
          },
          {
            "name": "Repomix Pack [Bun] (Linux)",
            "value": 566,
            "range": "±17",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 558ms, Q3: 575ms\nAll times: 546, 552, 554, 554, 558, 558, 560, 560, 565, 565, 566, 570, 571, 573, 575, 575, 578, 579, 614, 639ms\nRunner: AMD EPYC 7763 64-Core Processor x4\nRuntime: bun 1.5.0\nBun/Node: 0.82 (Node median 689ms on the same runner)"
          },
          {
            "name": "Repomix Pack --compress [Bun] (Linux)",
            "value": 2350,
            "range": "±235",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 2134ms, Q3: 2369ms\nAll times: 2060, 2092, 2114, 2126, 2130, 2134, 2160, 2307, 2327, 2349, 2350, 2351, 2352, 2366, 2366, 2369, 2375, 2383, 2437, 2734ms\nRunner: AMD EPYC 7763 64-Core Processor x4\nRuntime: bun 1.5.0\nBun/Node: 0.70 (Node median 3349ms on the same runner)"
          },
          {
            "name": "Repomix Pack (Windows)",
            "value": 904,
            "range": "±24",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 888ms, Q3: 912ms\nAll times: 878, 881, 881, 886, 887, 888, 890, 892, 896, 901, 904, 905, 908, 908, 909, 912, 913, 919, 928, 1014ms\nRunner: AMD EPYC 7763 64-Core Processor                 x4\nRuntime: node v26.15.1"
          },
          {
            "name": "Repomix Pack --compress (Windows)",
            "value": 3692,
            "range": "±54",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 3669ms, Q3: 3723ms\nAll times: 3629, 3647, 3662, 3664, 3664, 3669, 3674, 3675, 3676, 3684, 3692, 3696, 3703, 3706, 3707, 3723, 3729, 3735, 3737, 3834ms\nRunner: AMD EPYC 7763 64-Core Processor                 x4\nRuntime: node v26.15.1"
          },
          {
            "name": "Repomix Pack --style json (Windows)",
            "value": 925,
            "range": "±11",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 920ms, Q3: 931ms\nAll times: 907, 908, 912, 912, 917, 920, 920, 921, 922, 924, 925, 926, 928, 929, 930, 931, 934, 935, 937, 1063ms\nRunner: AMD EPYC 7763 64-Core Processor                 x4\nRuntime: node v26.15.1"
          },
          {
            "name": "Repomix Pack [Bun] (Windows)",
            "value": 830,
            "range": "±24",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 820ms, Q3: 844ms\nAll times: 793, 798, 803, 812, 816, 820, 825, 825, 826, 827, 830, 832, 834, 835, 841, 844, 845, 858, 883, 962ms\nRunner: AMD EPYC 7763 64-Core Processor                 x4\nRuntime: bun 1.5.0\nBun/Node: 0.92 (Node median 904ms on the same runner)"
          },
          {
            "name": "Repomix Pack --compress [Bun] (Windows)",
            "value": 2706,
            "range": "±226",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 2528ms, Q3: 2754ms\nAll times: 2402, 2415, 2454, 2454, 2493, 2528, 2545, 2655, 2681, 2692, 2706, 2719, 2729, 2735, 2745, 2754, 2760, 2815, 3143, 3237ms\nRunner: AMD EPYC 7763 64-Core Processor                 x4\nRuntime: bun 1.5.0\nBun/Node: 0.73 (Node median 3692ms on the same runner)"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "koukun0120@gmail.com",
            "name": "Kazuki Yamada",
            "username": "yamadashy"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "cafbeaf0e5204b26cb182eb3b3a75f93c141447c",
          "message": "fix(deps): Bump @repomix/strip-comments to 2.6.1 (#2196)\n\nintent(remove-comments): Reduce first-scan JS/TS compilation time while preserving packed output.\ndecision(verification): Swap only the scanner in one CLI build to isolate its effect on full runs.\nlearned(remove-comments): XML matched byte for byte on Repomix and React. Warm token-cache medians fell by 5% and 10% respectively.\n\nCo-Authored-By: OpenAI Codex <codex@openai.com>",
          "timestamp": "2026-12-26T23:00:45+09:00",
          "tree_id": "7f761f65d3b580f824706017cd1056864f20d574",
          "url": "https://github.com/yamadashy/repomix/commit/cafbeaf0e5204b26cb182eb3b3a75f93c141447c"
        },
        "date": 1798293970561,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "Repomix Pack (macOS)",
            "value": 712,
            "range": "±122",
            "unit": "ms",
            "extra": "Median of 30 runs\nQ1: 622ms, Q3: 744ms\nAll times: 566, 585, 602, 604, 608, 612, 620, 622, 632, 671, 677, 681, 698, 707, 709, 712, 713, 715, 715, 717, 720, 743, 744, 779, 790, 816, 818, 876, 915, 1174ms\nRunner: Apple M1 (Virtual) x3\nRuntime: node v26.15.1"
          },
          {
            "name": "Repomix Pack --compress (macOS)",
            "value": 2460,
            "range": "±426",
            "unit": "ms",
            "extra": "Median of 30 runs\nQ1: 2307ms, Q3: 2733ms\nAll times: 2127, 2170, 2219, 2240, 2263, 2298, 2299, 2307, 2308, 2356, 2366, 2380, 2411, 2426, 2431, 2460, 2562, 2569, 2571, 2601, 2694, 2719, 2733, 2736, 2778, 2814, 2880, 2887, 2945, 3170ms\nRunner: Apple M1 (Virtual) x3\nRuntime: node v26.15.1"
          },
          {
            "name": "Repomix Pack --style json (macOS)",
            "value": 711,
            "range": "±131",
            "unit": "ms",
            "extra": "Median of 30 runs\nQ1: 648ms, Q3: 779ms\nAll times: 612, 615, 623, 625, 642, 643, 643, 648, 652, 661, 670, 683, 685, 696, 696, 711, 730, 747, 749, 756, 772, 775, 779, 801, 805, 815, 833, 863, 880, 982ms\nRunner: Apple M1 (Virtual) x3\nRuntime: node v26.15.1"
          },
          {
            "name": "Repomix Pack [Bun] (macOS)",
            "value": 602,
            "range": "±106",
            "unit": "ms",
            "extra": "Median of 30 runs\nQ1: 541ms, Q3: 647ms\nAll times: 467, 485, 504, 515, 521, 525, 533, 541, 543, 556, 557, 562, 567, 585, 598, 602, 605, 616, 620, 632, 642, 647, 647, 648, 649, 668, 672, 689, 697, 723ms\nRunner: Apple M1 (Virtual) x3\nRuntime: bun 1.5.0\nBun/Node: 0.85 (Node median 712ms on the same runner)"
          },
          {
            "name": "Repomix Pack --compress [Bun] (macOS)",
            "value": 2102,
            "range": "±287",
            "unit": "ms",
            "extra": "Median of 30 runs\nQ1: 1952ms, Q3: 2239ms\nAll times: 1743, 1836, 1861, 1884, 1888, 1939, 1951, 1952, 1993, 1998, 2041, 2047, 2048, 2049, 2088, 2102, 2132, 2143, 2145, 2160, 2199, 2204, 2239, 2249, 2255, 2295, 2336, 2364, 2386, 2433ms\nRunner: Apple M1 (Virtual) x3\nRuntime: bun 1.5.0\nBun/Node: 0.85 (Node median 2460ms on the same runner)"
          },
          {
            "name": "Repomix Pack (Linux)",
            "value": 472,
            "range": "±6",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 471ms, Q3: 477ms\nAll times: 464, 464, 467, 468, 469, 471, 471, 471, 472, 472, 472, 473, 476, 476, 476, 477, 478, 480, 492, 608ms\nRunner: Intel(R) Xeon(R) 6975P-C x4\nRuntime: node v26.15.1"
          },
          {
            "name": "Repomix Pack --compress (Linux)",
            "value": 2331,
            "range": "±39",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 2316ms, Q3: 2355ms\nAll times: 2058, 2221, 2242, 2306, 2313, 2316, 2317, 2317, 2327, 2327, 2331, 2331, 2345, 2346, 2348, 2355, 2358, 2362, 2370, 2684ms\nRunner: Intel(R) Xeon(R) 6975P-C x4\nRuntime: node v26.15.1"
          },
          {
            "name": "Repomix Pack --style json (Linux)",
            "value": 494,
            "range": "±9",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 491ms, Q3: 500ms\nAll times: 485, 486, 488, 488, 488, 491, 491, 491, 493, 494, 494, 495, 497, 497, 500, 500, 500, 501, 506, 510ms\nRunner: Intel(R) Xeon(R) 6975P-C x4\nRuntime: node v26.15.1"
          },
          {
            "name": "Repomix Pack [Bun] (Linux)",
            "value": 422,
            "range": "±12",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 417ms, Q3: 429ms\nAll times: 409, 410, 414, 416, 416, 417, 418, 421, 421, 421, 422, 423, 426, 428, 429, 429, 429, 433, 435, 466ms\nRunner: Intel(R) Xeon(R) 6975P-C x4\nRuntime: bun 1.5.0\nBun/Node: 0.89 (Node median 472ms on the same runner)"
          },
          {
            "name": "Repomix Pack --compress [Bun] (Linux)",
            "value": 1786,
            "range": "±36",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 1772ms, Q3: 1808ms\nAll times: 1580, 1723, 1731, 1743, 1770, 1772, 1780, 1781, 1781, 1782, 1786, 1796, 1798, 1804, 1806, 1808, 1810, 1811, 1850, 2087ms\nRunner: Intel(R) Xeon(R) 6975P-C x4\nRuntime: bun 1.5.0\nBun/Node: 0.77 (Node median 2331ms on the same runner)"
          },
          {
            "name": "Repomix Pack (Windows)",
            "value": 998,
            "range": "±30",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 981ms, Q3: 1011ms\nAll times: 970, 973, 974, 978, 979, 981, 982, 991, 992, 996, 998, 1000, 1003, 1003, 1011, 1011, 1015, 1023, 1040, 1146ms\nRunner: INTEL(R) XEON(R) PLATINUM 8573C x4\nRuntime: node v26.15.1"
          },
          {
            "name": "Repomix Pack --compress (Windows)",
            "value": 3719,
            "range": "±61",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 3686ms, Q3: 3747ms\nAll times: 3659, 3667, 3675, 3682, 3686, 3686, 3688, 3690, 3691, 3702, 3719, 3722, 3732, 3737, 3746, 3747, 3780, 3857, 4156, 4251ms\nRunner: INTEL(R) XEON(R) PLATINUM 8573C x4\nRuntime: node v26.15.1"
          },
          {
            "name": "Repomix Pack --style json (Windows)",
            "value": 1017,
            "range": "±29",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 1009ms, Q3: 1038ms\nAll times: 975, 975, 986, 1002, 1003, 1009, 1014, 1014, 1014, 1015, 1017, 1018, 1022, 1024, 1031, 1038, 1046, 1062, 1273, 1416ms\nRunner: INTEL(R) XEON(R) PLATINUM 8573C x4\nRuntime: node v26.15.1"
          },
          {
            "name": "Repomix Pack [Bun] (Windows)",
            "value": 891,
            "range": "±21",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 883ms, Q3: 904ms\nAll times: 867, 870, 876, 878, 879, 883, 888, 889, 890, 891, 891, 893, 893, 895, 895, 904, 905, 905, 1028, 1044ms\nRunner: INTEL(R) XEON(R) PLATINUM 8573C x4\nRuntime: bun 1.5.0\nBun/Node: 0.89 (Node median 998ms on the same runner)"
          },
          {
            "name": "Repomix Pack --compress [Bun] (Windows)",
            "value": 2807,
            "range": "±73",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 2778ms, Q3: 2851ms\nAll times: 2511, 2550, 2743, 2759, 2765, 2778, 2785, 2788, 2788, 2806, 2807, 2809, 2811, 2817, 2821, 2851, 2860, 2867, 3205, 3281ms\nRunner: INTEL(R) XEON(R) PLATINUM 8573C x4\nRuntime: bun 1.5.0\nBun/Node: 0.75 (Node median 3719ms on the same runner)"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "koukun0120@gmail.com",
            "name": "Kazuki Yamada",
            "username": "yamadashy"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "9a41387e32eb18ec7c6c7c6b120f40dbae297069",
          "message": "fix(security): Pass dotted file extensions to secretlint (#2195)\n\nRepomix passed json without its leading dot, so the GCP rule skipped\nservice account JSON files that the generic private key rule could miss.\n\ndecision(security): Match the source creator in secretlint with path.extname so extension handling stays independent of individual rules.\nlearned(secretlint): Normal-length keys can trigger the generic private key rule and mask the missing GCP check in tests.\n\nCo-authored-by: GPT-6 <noreply@openai.com>",
          "timestamp": "2026-12-26T23:02:13+09:00",
          "tree_id": "e9f806bf2728b1e72639c34c163297a6ec29c025",
          "url": "https://github.com/yamadashy/repomix/commit/9a41387e32eb18ec7c6c7c6b120f40dbae297069"
        },
        "date": 1798294217070,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "Repomix Pack (macOS)",
            "value": 581,
            "range": "±109",
            "unit": "ms",
            "extra": "Median of 30 runs\nQ1: 552ms, Q3: 661ms\nAll times: 471, 521, 526, 532, 532, 537, 552, 552, 563, 565, 566, 573, 579, 579, 581, 581, 606, 609, 611, 612, 623, 647, 661, 668, 696, 768, 769, 838, 842, 1005ms\nRunner: Apple M1 (Virtual) x3\nRuntime: node v26.15.1"
          },
          {
            "name": "Repomix Pack --compress (macOS)",
            "value": 2166,
            "range": "±357",
            "unit": "ms",
            "extra": "Median of 30 runs\nQ1: 1979ms, Q3: 2336ms\nAll times: 1807, 1870, 1906, 1934, 1954, 1960, 1968, 1979, 2015, 2051, 2056, 2119, 2121, 2134, 2163, 2166, 2209, 2270, 2316, 2324, 2334, 2334, 2336, 2384, 2399, 2527, 2533, 2732, 2792, 3017ms\nRunner: Apple M1 (Virtual) x3\nRuntime: node v26.15.1"
          },
          {
            "name": "Repomix Pack --style json (macOS)",
            "value": 627,
            "range": "±123",
            "unit": "ms",
            "extra": "Median of 30 runs\nQ1: 577ms, Q3: 700ms\nAll times: 530, 537, 540, 545, 556, 560, 574, 577, 579, 582, 613, 616, 621, 621, 623, 627, 632, 634, 645, 645, 664, 688, 700, 716, 761, 786, 801, 866, 885, 956ms\nRunner: Apple M1 (Virtual) x3\nRuntime: node v26.15.1"
          },
          {
            "name": "Repomix Pack [Bun] (macOS)",
            "value": 494,
            "range": "±96",
            "unit": "ms",
            "extra": "Median of 30 runs\nQ1: 440ms, Q3: 536ms\nAll times: 416, 416, 427, 427, 436, 438, 438, 440, 442, 446, 469, 478, 479, 480, 487, 494, 496, 499, 501, 501, 518, 529, 536, 582, 583, 588, 606, 627, 714, 757ms\nRunner: Apple M1 (Virtual) x3\nRuntime: bun 1.5.0\nBun/Node: 0.85 (Node median 581ms on the same runner)"
          },
          {
            "name": "Repomix Pack --compress [Bun] (macOS)",
            "value": 1854,
            "range": "±288",
            "unit": "ms",
            "extra": "Median of 30 runs\nQ1: 1767ms, Q3: 2055ms\nAll times: 1608, 1630, 1680, 1732, 1732, 1754, 1755, 1767, 1767, 1796, 1814, 1837, 1841, 1845, 1848, 1854, 1859, 1884, 1893, 1935, 1971, 2045, 2055, 2064, 2088, 2099, 2124, 2152, 2241, 2386ms\nRunner: Apple M1 (Virtual) x3\nRuntime: bun 1.5.0\nBun/Node: 0.86 (Node median 2166ms on the same runner)"
          },
          {
            "name": "Repomix Pack (Linux)",
            "value": 531,
            "range": "±12",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 526ms, Q3: 538ms\nAll times: 519, 521, 523, 523, 525, 526, 526, 528, 529, 530, 531, 531, 531, 532, 533, 538, 540, 540, 542, 633ms\nRunner: INTEL(R) XEON(R) PLATINUM 8573C x4\nRuntime: node v26.15.1"
          },
          {
            "name": "Repomix Pack --compress (Linux)",
            "value": 2645,
            "range": "±67",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 2629ms, Q3: 2696ms\nAll times: 2342, 2399, 2609, 2625, 2626, 2629, 2630, 2632, 2639, 2640, 2645, 2645, 2645, 2648, 2659, 2696, 2711, 2713, 2752, 3329ms\nRunner: INTEL(R) XEON(R) PLATINUM 8573C x4\nRuntime: node v26.15.1"
          },
          {
            "name": "Repomix Pack --style json (Linux)",
            "value": 562,
            "range": "±12",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 555ms, Q3: 567ms\nAll times: 544, 544, 550, 550, 553, 555, 556, 559, 561, 562, 562, 564, 565, 565, 566, 567, 569, 575, 575, 688ms\nRunner: INTEL(R) XEON(R) PLATINUM 8573C x4\nRuntime: node v26.15.1"
          },
          {
            "name": "Repomix Pack [Bun] (Linux)",
            "value": 470,
            "range": "±12",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 466ms, Q3: 478ms\nAll times: 455, 457, 460, 460, 465, 466, 466, 467, 468, 470, 470, 471, 473, 474, 478, 478, 482, 483, 485, 581ms\nRunner: INTEL(R) XEON(R) PLATINUM 8573C x4\nRuntime: bun 1.5.0\nBun/Node: 0.89 (Node median 531ms on the same runner)"
          },
          {
            "name": "Repomix Pack --compress [Bun] (Linux)",
            "value": 2017,
            "range": "±76",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 1966ms, Q3: 2042ms\nAll times: 1743, 1776, 1797, 1808, 1930, 1966, 1986, 2003, 2009, 2017, 2017, 2035, 2036, 2037, 2039, 2042, 2058, 2090, 2105, 2349ms\nRunner: INTEL(R) XEON(R) PLATINUM 8573C x4\nRuntime: bun 1.5.0\nBun/Node: 0.76 (Node median 2645ms on the same runner)"
          },
          {
            "name": "Repomix Pack (Windows)",
            "value": 663,
            "range": "±20",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 653ms, Q3: 673ms\nAll times: 646, 647, 647, 649, 650, 653, 653, 654, 658, 662, 663, 664, 669, 670, 671, 673, 673, 674, 676, 678ms\nRunner: AMD EPYC 9V74 80-Core Processor                 x4\nRuntime: node v26.15.1"
          },
          {
            "name": "Repomix Pack --compress (Windows)",
            "value": 2764,
            "range": "±39",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 2754ms, Q3: 2793ms\nAll times: 2728, 2737, 2744, 2744, 2751, 2754, 2759, 2759, 2759, 2760, 2764, 2766, 2774, 2774, 2775, 2793, 2798, 2808, 2818, 2839ms\nRunner: AMD EPYC 9V74 80-Core Processor                 x4\nRuntime: node v26.15.1"
          },
          {
            "name": "Repomix Pack --style json (Windows)",
            "value": 680,
            "range": "±9",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 677ms, Q3: 686ms\nAll times: 667, 669, 670, 670, 671, 677, 679, 679, 679, 680, 680, 681, 681, 681, 683, 686, 691, 693, 711, 720ms\nRunner: AMD EPYC 9V74 80-Core Processor                 x4\nRuntime: node v26.15.1"
          },
          {
            "name": "Repomix Pack [Bun] (Windows)",
            "value": 610,
            "range": "±15",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 605ms, Q3: 620ms\nAll times: 597, 600, 602, 603, 604, 605, 605, 607, 607, 608, 610, 612, 614, 615, 619, 620, 623, 623, 628, 634ms\nRunner: AMD EPYC 9V74 80-Core Processor                 x4\nRuntime: bun 1.5.0\nBun/Node: 0.92 (Node median 663ms on the same runner)"
          },
          {
            "name": "Repomix Pack --compress [Bun] (Windows)",
            "value": 2025,
            "range": "±190",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 1869ms, Q3: 2059ms\nAll times: 1815, 1830, 1847, 1860, 1860, 1869, 1889, 1890, 1982, 2022, 2025, 2026, 2036, 2048, 2048, 2059, 2066, 2073, 2081, 2085ms\nRunner: AMD EPYC 9V74 80-Core Processor                 x4\nRuntime: bun 1.5.0\nBun/Node: 0.73 (Node median 2764ms on the same runner)"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "koukun0120@gmail.com",
            "name": "Kazuki Yamada",
            "username": "yamadashy"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "b81112fc0d4601af9ca3207c10851d8c84cda561",
          "message": "docs(github): Capture verification and origin in pull requests (#2182)\n\nintent(review): Help maintainers assess what contributors verified and how regressions surfaced.\ndecision(template): Keep the Verification heading visible so authors can add results without editing HTML comments.\n\nCo-authored-by: Claude Opus 5.5 <noreply@anthropic.com>",
          "timestamp": "2026-12-26T23:32:33+09:00",
          "tree_id": "6ba1d63a69e37bdb83d5cc3e53bd66f6d2f2e627",
          "url": "https://github.com/yamadashy/repomix/commit/b81112fc0d4601af9ca3207c10851d8c84cda561"
        },
        "date": 1798295920923,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "Repomix Pack (macOS)",
            "value": 1032,
            "range": "±273",
            "unit": "ms",
            "extra": "Median of 30 runs\nQ1: 935ms, Q3: 1208ms\nAll times: 810, 828, 842, 855, 858, 895, 930, 935, 936, 966, 985, 991, 992, 1013, 1014, 1032, 1079, 1098, 1136, 1166, 1174, 1201, 1208, 1216, 1251, 1273, 1274, 1292, 1485, 1828ms\nRunner: Apple M1 (Virtual) x3\nRuntime: node v26.15.1"
          },
          {
            "name": "Repomix Pack --compress (macOS)",
            "value": 3464,
            "range": "±322",
            "unit": "ms",
            "extra": "Median of 30 runs\nQ1: 3437ms, Q3: 3759ms\nAll times: 2615, 3019, 3123, 3137, 3281, 3370, 3411, 3437, 3439, 3444, 3444, 3456, 3459, 3461, 3462, 3464, 3549, 3571, 3576, 3582, 3639, 3731, 3759, 3773, 3835, 3872, 3993, 4087, 4250, 4509ms\nRunner: Apple M1 (Virtual) x3\nRuntime: node v26.15.1"
          },
          {
            "name": "Repomix Pack --style json (macOS)",
            "value": 1101,
            "range": "±191",
            "unit": "ms",
            "extra": "Median of 30 runs\nQ1: 997ms, Q3: 1188ms\nAll times: 808, 899, 907, 915, 920, 947, 968, 997, 1010, 1024, 1050, 1075, 1083, 1085, 1091, 1101, 1105, 1111, 1117, 1158, 1167, 1172, 1188, 1199, 1208, 1210, 1291, 1299, 1358, 1509ms\nRunner: Apple M1 (Virtual) x3\nRuntime: node v26.15.1"
          },
          {
            "name": "Repomix Pack [Bun] (macOS)",
            "value": 887,
            "range": "±156",
            "unit": "ms",
            "extra": "Median of 30 runs\nQ1: 794ms, Q3: 950ms\nAll times: 671, 680, 715, 738, 741, 751, 773, 794, 809, 834, 837, 841, 849, 860, 876, 887, 895, 915, 919, 921, 924, 942, 950, 957, 1014, 1020, 1030, 1088, 1093, 1215ms\nRunner: Apple M1 (Virtual) x3\nRuntime: bun 1.5.0\nBun/Node: 0.86 (Node median 1032ms on the same runner)"
          },
          {
            "name": "Repomix Pack --compress [Bun] (macOS)",
            "value": 2916,
            "range": "±404",
            "unit": "ms",
            "extra": "Median of 30 runs\nQ1: 2644ms, Q3: 3048ms\nAll times: 2189, 2209, 2268, 2328, 2371, 2458, 2580, 2644, 2644, 2654, 2853, 2861, 2877, 2910, 2915, 2916, 2989, 2997, 3000, 3032, 3034, 3038, 3048, 3068, 3119, 3283, 3437, 3445, 3775, 3777ms\nRunner: Apple M1 (Virtual) x3\nRuntime: bun 1.5.0\nBun/Node: 0.84 (Node median 3464ms on the same runner)"
          },
          {
            "name": "Repomix Pack (Linux)",
            "value": 713,
            "range": "±14",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 705ms, Q3: 719ms\nAll times: 697, 698, 698, 699, 703, 705, 706, 710, 712, 712, 713, 713, 714, 718, 719, 719, 720, 727, 740, 806ms\nRunner: AMD EPYC 7763 64-Core Processor x4\nRuntime: node v26.15.1"
          },
          {
            "name": "Repomix Pack --compress (Linux)",
            "value": 3392,
            "range": "±52",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 3373ms, Q3: 3425ms\nAll times: 3098, 3330, 3342, 3351, 3355, 3373, 3380, 3380, 3380, 3385, 3392, 3395, 3396, 3415, 3421, 3425, 3656, 3658, 3802, 4001ms\nRunner: AMD EPYC 7763 64-Core Processor x4\nRuntime: node v26.15.1"
          },
          {
            "name": "Repomix Pack --style json (Linux)",
            "value": 740,
            "range": "±9",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 736ms, Q3: 745ms\nAll times: 724, 729, 731, 731, 733, 736, 736, 736, 738, 739, 740, 743, 743, 743, 744, 745, 749, 757, 805, 823ms\nRunner: AMD EPYC 7763 64-Core Processor x4\nRuntime: node v26.15.1"
          },
          {
            "name": "Repomix Pack [Bun] (Linux)",
            "value": 572,
            "range": "±10",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 567ms, Q3: 577ms\nAll times: 564, 564, 565, 566, 567, 567, 568, 569, 569, 571, 572, 572, 574, 574, 574, 577, 578, 579, 581, 586ms\nRunner: AMD EPYC 7763 64-Core Processor x4\nRuntime: bun 1.5.0\nBun/Node: 0.80 (Node median 713ms on the same runner)"
          },
          {
            "name": "Repomix Pack --compress [Bun] (Linux)",
            "value": 2366,
            "range": "±203",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 2197ms, Q3: 2400ms\nAll times: 2084, 2100, 2138, 2147, 2166, 2197, 2198, 2338, 2350, 2364, 2366, 2368, 2369, 2370, 2393, 2400, 2407, 2458, 2507, 2756ms\nRunner: AMD EPYC 7763 64-Core Processor x4\nRuntime: bun 1.5.0\nBun/Node: 0.70 (Node median 3392ms on the same runner)"
          },
          {
            "name": "Repomix Pack (Windows)",
            "value": 653,
            "range": "±28",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 640ms, Q3: 668ms\nAll times: 611, 621, 625, 627, 632, 640, 641, 641, 649, 649, 653, 656, 657, 659, 665, 668, 675, 683, 688, 721ms\nRunner: AMD EPYC 9V45 96-Core Processor                 x4\nRuntime: node v26.15.1"
          },
          {
            "name": "Repomix Pack --compress (Windows)",
            "value": 2312,
            "range": "±71",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 2292ms, Q3: 2363ms\nAll times: 2231, 2251, 2262, 2271, 2273, 2292, 2295, 2301, 2301, 2309, 2312, 2321, 2342, 2343, 2354, 2363, 2368, 2373, 2392, 2459ms\nRunner: AMD EPYC 9V45 96-Core Processor                 x4\nRuntime: node v26.15.1"
          },
          {
            "name": "Repomix Pack --style json (Windows)",
            "value": 672,
            "range": "±34",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 652ms, Q3: 686ms\nAll times: 625, 640, 643, 645, 652, 652, 655, 660, 667, 670, 672, 673, 675, 681, 684, 686, 687, 688, 699, 709ms\nRunner: AMD EPYC 9V45 96-Core Processor                 x4\nRuntime: node v26.15.1"
          },
          {
            "name": "Repomix Pack [Bun] (Windows)",
            "value": 598,
            "range": "±28",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 586ms, Q3: 614ms\nAll times: 554, 570, 582, 583, 584, 586, 593, 594, 596, 597, 598, 599, 607, 612, 612, 614, 620, 626, 637, 640ms\nRunner: AMD EPYC 9V45 96-Core Processor                 x4\nRuntime: bun 1.5.0\nBun/Node: 0.92 (Node median 653ms on the same runner)"
          },
          {
            "name": "Repomix Pack --compress [Bun] (Windows)",
            "value": 1706,
            "range": "±117",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 1662ms, Q3: 1779ms\nAll times: 1582, 1594, 1622, 1646, 1654, 1662, 1664, 1679, 1699, 1702, 1706, 1717, 1754, 1761, 1770, 1779, 1821, 1826, 1844, 1903ms\nRunner: AMD EPYC 9V45 96-Core Processor                 x4\nRuntime: bun 1.5.0\nBun/Node: 0.74 (Node median 2312ms on the same runner)"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "koukun0120@gmail.com",
            "name": "Kazuki Yamada",
            "username": "yamadashy"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "c29f84ab9b2e63176fc16c029b8f548b8918cacb",
          "message": "chore(skills): Add a test-first Repomix bug fix workflow (#2181)\n\n* chore(skills): Add a test-first Repomix bug fix workflow\n\nintent(skills): Make each bug fix reproducible from the real CLI or MCP server and preserve the failing test in history\ndecision(verification): Compare the original matrix separately when a new regression assertion prevents the baseline from completing\nlearned(reproduction): All 12 historical bugs in the replay required boundary inputs\n\nCo-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>\n\n* docs(skills): Show how to compare the original verification matrix\n\nintent(verification): Make the fallback reproducible when a new assertion prevents the baseline from completing\ndecision(verification): Run the parent script beside verify.sh with Bash and clean it up on exit to preserve root discovery without leaving a file to stage\ndecision(attribution): Put the discovery source and regression reference in the PR body so agents know where to record them\n\nCo-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>\n\n* fix(skills): Preserve comparison evidence for a failing baseline\n\nconstraint(reproduction): Limit the workflow to CLI and MCP bugs because the harness cannot drive the website or extension\ndecision(verification): Capture the original baseline failure so the head matrix and direct diff still run without masking its exit status\n\nCo-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>\n\n---------\n\nCo-authored-by: Claude Opus 5.5 <noreply@anthropic.com>",
          "timestamp": "2026-12-26T23:53:39+09:00",
          "tree_id": "97d10ecb07a015ce3282adffe4e5949d47c59fd9",
          "url": "https://github.com/yamadashy/repomix/commit/c29f84ab9b2e63176fc16c029b8f548b8918cacb"
        },
        "date": 1798297099384,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "Repomix Pack (macOS)",
            "value": 662,
            "range": "±360",
            "unit": "ms",
            "extra": "Median of 30 runs\nQ1: 565ms, Q3: 925ms\nAll times: 479, 496, 501, 527, 534, 561, 562, 565, 585, 591, 597, 598, 601, 622, 630, 662, 665, 674, 696, 704, 707, 878, 925, 981, 986, 1013, 1091, 1134, 1161, 1295ms\nRunner: Apple M1 (Virtual) x3\nRuntime: node v26.15.1"
          },
          {
            "name": "Repomix Pack --compress (macOS)",
            "value": 2565,
            "range": "±1058",
            "unit": "ms",
            "extra": "Median of 30 runs\nQ1: 2157ms, Q3: 3215ms\nAll times: 1979, 2012, 2032, 2067, 2105, 2118, 2141, 2157, 2160, 2212, 2220, 2249, 2291, 2318, 2423, 2565, 2700, 2715, 2778, 2902, 2907, 3109, 3215, 3280, 3466, 3494, 3540, 3757, 3814, 4342ms\nRunner: Apple M1 (Virtual) x3\nRuntime: node v26.15.1"
          },
          {
            "name": "Repomix Pack --style json (macOS)",
            "value": 727,
            "range": "±244",
            "unit": "ms",
            "extra": "Median of 30 runs\nQ1: 594ms, Q3: 838ms\nAll times: 502, 513, 515, 539, 555, 591, 592, 594, 594, 603, 609, 626, 641, 643, 690, 727, 738, 774, 780, 784, 791, 800, 838, 911, 911, 963, 991, 1012, 1103, 1243ms\nRunner: Apple M1 (Virtual) x3\nRuntime: node v26.15.1"
          },
          {
            "name": "Repomix Pack [Bun] (macOS)",
            "value": 595,
            "range": "±261",
            "unit": "ms",
            "extra": "Median of 30 runs\nQ1: 466ms, Q3: 727ms\nAll times: 404, 416, 416, 445, 456, 462, 465, 466, 484, 484, 490, 495, 516, 556, 594, 595, 606, 621, 623, 633, 650, 653, 727, 738, 808, 835, 862, 906, 956, 957ms\nRunner: Apple M1 (Virtual) x3\nRuntime: bun 1.5.0\nBun/Node: 0.90 (Node median 662ms on the same runner)"
          },
          {
            "name": "Repomix Pack --compress [Bun] (macOS)",
            "value": 2059,
            "range": "±713",
            "unit": "ms",
            "extra": "Median of 30 runs\nQ1: 1875ms, Q3: 2588ms\nAll times: 1680, 1723, 1752, 1762, 1771, 1836, 1861, 1875, 1911, 1937, 1937, 1984, 2002, 2039, 2047, 2059, 2079, 2101, 2273, 2336, 2360, 2506, 2588, 2721, 2908, 3009, 3243, 3291, 3471, 3849ms\nRunner: Apple M1 (Virtual) x3\nRuntime: bun 1.5.0\nBun/Node: 0.80 (Node median 2565ms on the same runner)"
          },
          {
            "name": "Repomix Pack (Linux)",
            "value": 523,
            "range": "±16",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 518ms, Q3: 534ms\nAll times: 514, 514, 515, 517, 518, 518, 520, 520, 521, 521, 523, 523, 530, 531, 533, 534, 570, 608, 610, 615ms\nRunner: AMD EPYC 9V74 80-Core Processor x4\nRuntime: node v26.15.1"
          },
          {
            "name": "Repomix Pack --compress (Linux)",
            "value": 2531,
            "range": "±69",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 2505ms, Q3: 2574ms\nAll times: 2072, 2332, 2447, 2489, 2501, 2505, 2523, 2526, 2527, 2530, 2531, 2532, 2539, 2542, 2554, 2574, 2576, 2583, 2590, 2619ms\nRunner: AMD EPYC 9V74 80-Core Processor x4\nRuntime: node v26.15.1"
          },
          {
            "name": "Repomix Pack --style json (Linux)",
            "value": 547,
            "range": "±18",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 543ms, Q3: 561ms\nAll times: 538, 539, 540, 541, 542, 543, 543, 544, 545, 546, 547, 547, 548, 555, 556, 561, 562, 562, 562, 634ms\nRunner: AMD EPYC 9V74 80-Core Processor x4\nRuntime: node v26.15.1"
          },
          {
            "name": "Repomix Pack [Bun] (Linux)",
            "value": 446,
            "range": "±12",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 442ms, Q3: 454ms\nAll times: 432, 435, 437, 441, 442, 442, 443, 445, 445, 446, 446, 446, 447, 451, 453, 454, 456, 457, 508, 569ms\nRunner: AMD EPYC 9V74 80-Core Processor x4\nRuntime: bun 1.5.0\nBun/Node: 0.85 (Node median 523ms on the same runner)"
          },
          {
            "name": "Repomix Pack --compress [Bun] (Linux)",
            "value": 1803,
            "range": "±57",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 1774ms, Q3: 1831ms\nAll times: 1597, 1635, 1666, 1751, 1752, 1774, 1783, 1787, 1798, 1801, 1803, 1804, 1806, 1818, 1824, 1831, 1851, 1909, 1962, 2084ms\nRunner: AMD EPYC 9V74 80-Core Processor x4\nRuntime: bun 1.5.0\nBun/Node: 0.71 (Node median 2531ms on the same runner)"
          },
          {
            "name": "Repomix Pack (Windows)",
            "value": 647,
            "range": "±47",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 631ms, Q3: 678ms\nAll times: 598, 611, 628, 628, 631, 631, 632, 638, 638, 641, 647, 651, 653, 656, 660, 678, 686, 689, 729, 902ms\nRunner: AMD EPYC 9V45 96-Core Processor                 x4\nRuntime: node v26.15.1"
          },
          {
            "name": "Repomix Pack --compress (Windows)",
            "value": 2288,
            "range": "±162",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 2233ms, Q3: 2395ms\nAll times: 2178, 2206, 2225, 2232, 2233, 2233, 2237, 2248, 2253, 2260, 2288, 2330, 2344, 2354, 2385, 2395, 2412, 2433, 2563, 2853ms\nRunner: AMD EPYC 9V45 96-Core Processor                 x4\nRuntime: node v26.15.1"
          },
          {
            "name": "Repomix Pack --style json (Windows)",
            "value": 664,
            "range": "±43",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 642ms, Q3: 685ms\nAll times: 615, 626, 633, 634, 641, 642, 646, 651, 654, 661, 664, 667, 672, 675, 677, 685, 686, 686, 719, 935ms\nRunner: AMD EPYC 9V45 96-Core Processor                 x4\nRuntime: node v26.15.1"
          },
          {
            "name": "Repomix Pack [Bun] (Windows)",
            "value": 585,
            "range": "±47",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 575ms, Q3: 622ms\nAll times: 543, 556, 570, 573, 574, 575, 577, 578, 581, 582, 585, 586, 591, 599, 602, 622, 623, 625, 660, 773ms\nRunner: AMD EPYC 9V45 96-Core Processor                 x4\nRuntime: bun 1.5.0\nBun/Node: 0.90 (Node median 647ms on the same runner)"
          },
          {
            "name": "Repomix Pack --compress [Bun] (Windows)",
            "value": 1682,
            "range": "±67",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 1672ms, Q3: 1739ms\nAll times: 1501, 1511, 1555, 1570, 1650, 1672, 1677, 1677, 1678, 1679, 1682, 1699, 1710, 1718, 1719, 1739, 1761, 1799, 1845, 2119ms\nRunner: AMD EPYC 9V45 96-Core Processor                 x4\nRuntime: bun 1.5.0\nBun/Node: 0.74 (Node median 2288ms on the same runner)"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "koukun0120@gmail.com",
            "name": "Kazuki Yamada",
            "username": "yamadashy"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "c796f1fa7aaea14256359dcbc1a43380e6936632",
          "message": "Merge pull request #2194 from yamadashy/renovate/root-non-major-dependencies\n\nfix(deps): update dependency minimatch to ^11.0.19",
          "timestamp": "2026-12-27T13:02:41+09:00",
          "tree_id": "354d82342258fa0223e7721aaa73fcd541cf1074",
          "url": "https://github.com/yamadashy/repomix/commit/c796f1fa7aaea14256359dcbc1a43380e6936632"
        },
        "date": 1798344527809,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "Repomix Pack (macOS)",
            "value": 1010,
            "range": "±258",
            "unit": "ms",
            "extra": "Median of 30 runs\nQ1: 833ms, Q3: 1091ms\nAll times: 737, 782, 804, 806, 816, 817, 831, 833, 880, 880, 922, 961, 975, 979, 1009, 1010, 1021, 1022, 1037, 1042, 1047, 1066, 1091, 1126, 1138, 1308, 1313, 1546, 1653, 1730ms\nRunner: Apple M1 (Virtual) x3\nRuntime: node v26.15.1"
          },
          {
            "name": "Repomix Pack --compress (macOS)",
            "value": 3186,
            "range": "±808",
            "unit": "ms",
            "extra": "Median of 30 runs\nQ1: 2976ms, Q3: 3784ms\nAll times: 2816, 2817, 2842, 2849, 2897, 2911, 2968, 2976, 3024, 3030, 3080, 3114, 3120, 3133, 3153, 3186, 3311, 3369, 3413, 3474, 3502, 3783, 3784, 3803, 4096, 4105, 4806, 4952, 5005, 7021ms\nRunner: Apple M1 (Virtual) x3\nRuntime: node v26.15.1"
          },
          {
            "name": "Repomix Pack --style json (macOS)",
            "value": 990,
            "range": "±235",
            "unit": "ms",
            "extra": "Median of 30 runs\nQ1: 863ms, Q3: 1098ms\nAll times: 734, 749, 819, 844, 847, 857, 862, 863, 871, 924, 927, 947, 950, 962, 966, 990, 1029, 1037, 1038, 1059, 1071, 1097, 1098, 1121, 1178, 1187, 1227, 1247, 1467, 1521ms\nRunner: Apple M1 (Virtual) x3\nRuntime: node v26.15.1"
          },
          {
            "name": "Repomix Pack [Bun] (macOS)",
            "value": 740,
            "range": "±123",
            "unit": "ms",
            "extra": "Median of 30 runs\nQ1: 682ms, Q3: 805ms\nAll times: 597, 614, 625, 627, 638, 641, 671, 682, 682, 688, 696, 705, 706, 716, 732, 740, 751, 760, 780, 782, 789, 803, 805, 853, 923, 966, 1001, 1129, 1146, 1272ms\nRunner: Apple M1 (Virtual) x3\nRuntime: bun 1.5.0\nBun/Node: 0.73 (Node median 1010ms on the same runner)"
          },
          {
            "name": "Repomix Pack --compress [Bun] (macOS)",
            "value": 2746,
            "range": "±795",
            "unit": "ms",
            "extra": "Median of 30 runs\nQ1: 2517ms, Q3: 3312ms\nAll times: 2373, 2376, 2425, 2428, 2466, 2466, 2496, 2517, 2521, 2581, 2610, 2641, 2654, 2670, 2694, 2746, 2781, 2790, 2804, 2928, 2940, 3288, 3312, 3321, 3481, 3505, 3535, 3562, 3570, 3623ms\nRunner: Apple M1 (Virtual) x3\nRuntime: bun 1.5.0\nBun/Node: 0.86 (Node median 3186ms on the same runner)"
          },
          {
            "name": "Repomix Pack (Linux)",
            "value": 466,
            "range": "±12",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 457ms, Q3: 469ms\nAll times: 449, 452, 454, 455, 456, 457, 458, 462, 462, 463, 466, 467, 468, 469, 469, 469, 470, 472, 475, 521ms\nRunner: Intel(R) Xeon(R) 6975P-C x4\nRuntime: node v26.15.1"
          },
          {
            "name": "Repomix Pack --compress (Linux)",
            "value": 2333,
            "range": "±46",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 2311ms, Q3: 2357ms\nAll times: 2107, 2265, 2284, 2285, 2308, 2311, 2315, 2324, 2326, 2331, 2333, 2333, 2337, 2352, 2355, 2357, 2361, 2381, 2386, 2695ms\nRunner: Intel(R) Xeon(R) 6975P-C x4\nRuntime: node v26.15.1"
          },
          {
            "name": "Repomix Pack --style json (Linux)",
            "value": 487,
            "range": "±15",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 480ms, Q3: 495ms\nAll times: 473, 474, 479, 480, 480, 480, 481, 486, 487, 487, 487, 491, 492, 492, 494, 495, 498, 499, 530, 562ms\nRunner: Intel(R) Xeon(R) 6975P-C x4\nRuntime: node v26.15.1"
          },
          {
            "name": "Repomix Pack [Bun] (Linux)",
            "value": 416,
            "range": "±16",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 408ms, Q3: 424ms\nAll times: 398, 398, 402, 403, 404, 408, 409, 411, 412, 412, 416, 418, 420, 422, 422, 424, 425, 427, 446, 470ms\nRunner: Intel(R) Xeon(R) 6975P-C x4\nRuntime: bun 1.5.0\nBun/Node: 0.89 (Node median 466ms on the same runner)"
          },
          {
            "name": "Repomix Pack --compress [Bun] (Linux)",
            "value": 1756,
            "range": "±79",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 1717ms, Q3: 1796ms\nAll times: 1598, 1638, 1690, 1696, 1703, 1717, 1723, 1730, 1735, 1736, 1756, 1761, 1768, 1768, 1794, 1796, 1805, 1813, 2027, 2051ms\nRunner: Intel(R) Xeon(R) 6975P-C x4\nRuntime: bun 1.5.0\nBun/Node: 0.75 (Node median 2333ms on the same runner)"
          },
          {
            "name": "Repomix Pack (Windows)",
            "value": 666,
            "range": "±13",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 658ms, Q3: 671ms\nAll times: 636, 655, 656, 656, 658, 658, 659, 660, 663, 664, 666, 668, 668, 668, 669, 671, 672, 677, 681, 816ms\nRunner: AMD EPYC 9V74 80-Core Processor                 x4\nRuntime: node v26.15.1"
          },
          {
            "name": "Repomix Pack --compress (Windows)",
            "value": 2776,
            "range": "±56",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 2758ms, Q3: 2814ms\nAll times: 2724, 2738, 2740, 2746, 2753, 2758, 2758, 2770, 2772, 2776, 2776, 2776, 2784, 2785, 2791, 2814, 2816, 2817, 3037, 3208ms\nRunner: AMD EPYC 9V74 80-Core Processor                 x4\nRuntime: node v26.15.1"
          },
          {
            "name": "Repomix Pack --style json (Windows)",
            "value": 680,
            "range": "±11",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 677ms, Q3: 688ms\nAll times: 670, 670, 671, 671, 675, 677, 677, 678, 679, 679, 680, 680, 682, 683, 685, 688, 693, 693, 768, 831ms\nRunner: AMD EPYC 9V74 80-Core Processor                 x4\nRuntime: node v26.15.1"
          },
          {
            "name": "Repomix Pack [Bun] (Windows)",
            "value": 622,
            "range": "±14",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 614ms, Q3: 628ms\nAll times: 600, 603, 603, 608, 611, 614, 616, 617, 618, 618, 622, 623, 623, 626, 628, 628, 635, 638, 713, 724ms\nRunner: AMD EPYC 9V74 80-Core Processor                 x4\nRuntime: bun 1.5.0\nBun/Node: 0.93 (Node median 666ms on the same runner)"
          },
          {
            "name": "Repomix Pack --compress [Bun] (Windows)",
            "value": 2020,
            "range": "±153",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 1899ms, Q3: 2052ms\nAll times: 1797, 1809, 1853, 1865, 1866, 1899, 1982, 1986, 1995, 2003, 2020, 2037, 2045, 2048, 2049, 2052, 2055, 2059, 2236, 2356ms\nRunner: AMD EPYC 9V74 80-Core Processor                 x4\nRuntime: bun 1.5.0\nBun/Node: 0.73 (Node median 2776ms on the same runner)"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "koukun0120@gmail.com",
            "name": "Kazuki Yamada",
            "username": "yamadashy"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "ae5cc9dfb93fed1d7ef31bcb9455026d6a72448f",
          "message": "Merge pull request #2197 from yamadashy/renovate/root-non-major-dependencies\n\nfix(deps): update dependency @repomix/strip-comments to ^2.6.2",
          "timestamp": "2026-12-27T14:02:19+09:00",
          "tree_id": "599706f9e88f5ad4d80ba778fe5dd6baedb0aa54",
          "url": "https://github.com/yamadashy/repomix/commit/ae5cc9dfb93fed1d7ef31bcb9455026d6a72448f"
        },
        "date": 1798348057742,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "Repomix Pack (macOS)",
            "value": 736,
            "range": "±155",
            "unit": "ms",
            "extra": "Median of 30 runs\nQ1: 694ms, Q3: 849ms\nAll times: 642, 642, 657, 670, 671, 674, 690, 694, 695, 710, 711, 717, 719, 734, 735, 736, 755, 772, 774, 795, 795, 802, 849, 854, 854, 860, 908, 917, 952, 1063ms\nRunner: Apple M1 (Virtual) x3\nRuntime: node v26.15.1"
          },
          {
            "name": "Repomix Pack --compress (macOS)",
            "value": 2536,
            "range": "±359",
            "unit": "ms",
            "extra": "Median of 30 runs\nQ1: 2423ms, Q3: 2782ms\nAll times: 2301, 2335, 2350, 2365, 2381, 2406, 2414, 2423, 2427, 2427, 2443, 2480, 2492, 2505, 2517, 2536, 2575, 2587, 2591, 2600, 2660, 2711, 2782, 2822, 2852, 2891, 3046, 3164, 3230, 3354ms\nRunner: Apple M1 (Virtual) x3\nRuntime: node v26.15.1"
          },
          {
            "name": "Repomix Pack --style json (macOS)",
            "value": 722,
            "range": "±83",
            "unit": "ms",
            "extra": "Median of 30 runs\nQ1: 683ms, Q3: 766ms\nAll times: 579, 657, 662, 674, 676, 677, 683, 683, 684, 689, 696, 698, 717, 720, 721, 722, 723, 725, 734, 738, 739, 765, 766, 768, 781, 794, 801, 851, 940, 1071ms\nRunner: Apple M1 (Virtual) x3\nRuntime: node v26.15.1"
          },
          {
            "name": "Repomix Pack [Bun] (macOS)",
            "value": 568,
            "range": "±101",
            "unit": "ms",
            "extra": "Median of 30 runs\nQ1: 536ms, Q3: 637ms\nAll times: 471, 489, 499, 503, 530, 531, 531, 536, 539, 544, 546, 551, 558, 564, 565, 568, 569, 574, 581, 598, 613, 635, 637, 664, 678, 732, 753, 776, 810, 844ms\nRunner: Apple M1 (Virtual) x3\nRuntime: bun 1.5.0\nBun/Node: 0.77 (Node median 736ms on the same runner)"
          },
          {
            "name": "Repomix Pack --compress [Bun] (macOS)",
            "value": 2222,
            "range": "±281",
            "unit": "ms",
            "extra": "Median of 30 runs\nQ1: 2153ms, Q3: 2434ms\nAll times: 1909, 1930, 2035, 2100, 2104, 2134, 2135, 2153, 2173, 2173, 2185, 2186, 2203, 2205, 2210, 2222, 2240, 2299, 2317, 2383, 2404, 2419, 2434, 2452, 2516, 2561, 2565, 2570, 2645, 2937ms\nRunner: Apple M1 (Virtual) x3\nRuntime: bun 1.5.0\nBun/Node: 0.88 (Node median 2536ms on the same runner)"
          },
          {
            "name": "Repomix Pack (Linux)",
            "value": 627,
            "range": "±12",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 621ms, Q3: 633ms\nAll times: 617, 617, 619, 620, 620, 621, 624, 625, 626, 627, 627, 628, 629, 630, 632, 633, 634, 641, 709, 802ms\nRunner: INTEL(R) XEON(R) PLATINUM 8573C x4\nRuntime: node v26.15.1"
          },
          {
            "name": "Repomix Pack --compress (Linux)",
            "value": 3196,
            "range": "±55",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 3163ms, Q3: 3218ms\nAll times: 2876, 2895, 3122, 3127, 3163, 3163, 3164, 3180, 3183, 3191, 3196, 3197, 3198, 3203, 3214, 3218, 3230, 3245, 3251, 3510ms\nRunner: INTEL(R) XEON(R) PLATINUM 8573C x4\nRuntime: node v26.15.1"
          },
          {
            "name": "Repomix Pack --style json (Linux)",
            "value": 662,
            "range": "±16",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 655ms, Q3: 671ms\nAll times: 643, 648, 652, 653, 655, 655, 656, 657, 658, 660, 662, 665, 666, 668, 671, 671, 677, 684, 690, 746ms\nRunner: INTEL(R) XEON(R) PLATINUM 8573C x4\nRuntime: node v26.15.1"
          },
          {
            "name": "Repomix Pack [Bun] (Linux)",
            "value": 562,
            "range": "±13",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 554ms, Q3: 567ms\nAll times: 534, 543, 547, 550, 553, 554, 556, 556, 560, 562, 562, 564, 565, 565, 566, 567, 567, 569, 576, 593ms\nRunner: INTEL(R) XEON(R) PLATINUM 8573C x4\nRuntime: bun 1.5.0\nBun/Node: 0.90 (Node median 627ms on the same runner)"
          },
          {
            "name": "Repomix Pack --compress [Bun] (Linux)",
            "value": 2409,
            "range": "±128",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 2322ms, Q3: 2450ms\nAll times: 2128, 2143, 2173, 2190, 2193, 2322, 2387, 2389, 2392, 2408, 2409, 2426, 2428, 2440, 2441, 2450, 2461, 2479, 2548, 2550ms\nRunner: INTEL(R) XEON(R) PLATINUM 8573C x4\nRuntime: bun 1.5.0\nBun/Node: 0.75 (Node median 3196ms on the same runner)"
          },
          {
            "name": "Repomix Pack (Windows)",
            "value": 894,
            "range": "±56",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 889ms, Q3: 945ms\nAll times: 881, 884, 885, 885, 887, 889, 890, 891, 892, 892, 894, 894, 901, 904, 911, 945, 975, 1018, 1028, 1442ms\nRunner: AMD EPYC 7763 64-Core Processor                 x4\nRuntime: node v26.15.1"
          },
          {
            "name": "Repomix Pack --compress (Windows)",
            "value": 3676,
            "range": "±66",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 3647ms, Q3: 3713ms\nAll times: 3602, 3614, 3624, 3631, 3645, 3647, 3655, 3667, 3675, 3675, 3676, 3684, 3690, 3694, 3713, 3713, 3714, 3831, 3943, 4782ms\nRunner: AMD EPYC 7763 64-Core Processor                 x4\nRuntime: node v26.15.1"
          },
          {
            "name": "Repomix Pack --style json (Windows)",
            "value": 922,
            "range": "±51",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 906ms, Q3: 957ms\nAll times: 877, 890, 891, 893, 903, 906, 912, 918, 920, 921, 922, 923, 924, 926, 926, 957, 957, 958, 1017, 1501ms\nRunner: AMD EPYC 7763 64-Core Processor                 x4\nRuntime: node v26.15.1"
          },
          {
            "name": "Repomix Pack [Bun] (Windows)",
            "value": 813,
            "range": "±63",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 796ms, Q3: 859ms\nAll times: 788, 789, 790, 793, 796, 796, 803, 804, 805, 811, 813, 816, 823, 825, 843, 859, 910, 910, 953, 1020ms\nRunner: AMD EPYC 7763 64-Core Processor                 x4\nRuntime: bun 1.5.0\nBun/Node: 0.91 (Node median 894ms on the same runner)"
          },
          {
            "name": "Repomix Pack --compress [Bun] (Windows)",
            "value": 2681,
            "range": "±202",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 2539ms, Q3: 2741ms\nAll times: 2366, 2395, 2410, 2458, 2487, 2539, 2622, 2649, 2653, 2678, 2681, 2681, 2685, 2722, 2729, 2741, 2772, 2975, 3136, 3334ms\nRunner: AMD EPYC 7763 64-Core Processor                 x4\nRuntime: bun 1.5.0\nBun/Node: 0.73 (Node median 3676ms on the same runner)"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "koukun0120@gmail.com",
            "name": "Kazuki Yamada",
            "username": "yamadashy"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "1221dfd8caafd932e45b544f1a7711aa74c3e104",
          "message": "feat(website): Add a dashboard for the benchmark history (#2200)\n\n* feat(website): Add a dashboard for the benchmark history\n\nintent(bench-dashboard): the stock chart page is hard to analyse, so answer \"faster or slower, and since when\" first, with period and series filters\ndecision(source-location): website/bench, because perf-benchmark-history already ignores website/** and Renovate already groups website packages\ndecision(bundle): one index.html with script and styles inside, so a publish is atomic and a cached page never misses its assets\ndecision(chart): Recharts for axes and lines, but raw points as one SVG path per series to keep 450 commits smooth\ndecision(baseline): compare medians of 10 commits with a rank-sum test, because single commits differ by 50% on hosted runners\ndecision(change-points): exact segmentation of log values, joined across systems, because only code or runtime changes move every system\ndecision(axis): space commits evenly by default, because most results fall on a few busy days\nrejected(change-points): correcting old results for CPU speed, because entries before 21 December 2026 recorded no runner\nrejected(releases): GitHub API at runtime, because the page must not depend on third parties; tags are bundled and later bumps are read from data.js\nconstraint(benchmark-workload): the benchmark packs this repository, so .repomixignore excludes the dashboard to keep the measured input unchanged\nconstraint(commit-messages): untrusted text, so data.js is parsed and never executed, and the page allows only its own script\nlearned(recharts): the axis scale hooks return NaN on the first render, so custom layers compute positions from the plot area\n\nCo-Authored-By: Claude Opus 5.6 <noreply@anthropic.com>\n\n* ci(website): Publish the benchmark dashboard to gh-pages\n\nintent(bench-dashboard): publish the built page next to data.js without starting a benchmark run\ndecision(publish-race): retry on the new gh-pages tip and never force, since github-action-benchmark retries the same way\ndecision(permissions): build and publish in separate jobs, so no npm package runs with a write token\nrejected(concurrency): sharing the perf-benchmark-history group, because a queued publish would replace a waiting benchmark run\nconstraint(data-js): the script stages only the two index.html files, so results cannot be deleted or overwritten\ndecision(ci-website): skip website/bench there, because its jobs only cover the VitePress client and the server\n\nCo-Authored-By: Claude Opus 5.6 <noreply@anthropic.com>\n\n* fix(website): Commit the dashboard modules that the root ignore rule hid\n\nThe root .gitignore ignores every lib directory, so src/lib existed only\nin the local checkout and the build failed on GitHub.\n\nintent(website): Make the dashboard build from a fresh checkout\ndecision(website): Re-include src/lib in the dashboard's own .gitignore instead of renaming it, because the component imports use the @/lib path\nlearned(website): Local checks pass with ignored files present, so a new package needs a build from a clean clone\n\nCo-Authored-By: Claude Opus 5.6 <noreply@anthropic.com>\n\n* fix(website): Correct period bounds and hidden outliers in the dashboard\n\nReview found cases where the dashboard showed a wrong date, counted a\ncommit twice or dropped a result without saying so.\n\nintent(website): Make every shown period and count match the results behind it\ndecision(website): Store period bounds in the URL to the millisecond, because rounding the end of a day up moved it to the next date\ndecision(website): Clip only slow outliers, since fast ones cannot stretch the axis below zero and vanished without a marker\nconstraint(website): Local days can last 23 or 25 hours, so the end of a day comes from the calendar and not from adding 24 hours\ndecision(repomix): Exclude the dashboard workflow from packing too, so the benchmark workload stays the same\n\nCo-Authored-By: Claude Opus 5.6 <noreply@anthropic.com>\n\n* fix(website): Count ties, gaps and thin series correctly in level shifts\n\nintent(website): Keep the statistics from hiding a real change or overstating the evidence for a shift\ndecision(website): Correct the rank test for equal values, because millisecond results repeat and the plain variance is too wide\ndecision(website): Start the candidate range right after the last result of the old level, so commits without a benchmark stay suspects\ndecision(website): Count a system as unaffected only when it has a full level on both sides of the shift\nlearned(website): Summed fractions can land just below an exact half, so the CPU mix is compared with whole numbers\n\nCo-Authored-By: Claude Opus 5.6 <noreply@anthropic.com>\n\n* fix(website): Keep distant shifts apart when a system has a gap\n\nintent(website): Report separate performance changes as separate shifts\ndecision(website): Group shifts by measured commits only and use the wider range just for the candidate list, because a long gap on one system bridged unrelated shifts\n\nCo-Authored-By: Claude Opus 5.6 <noreply@anthropic.com>\n\n* fix(website): Address the dashboard review findings\n\nintent(website): Keep the dashboard from claiming more than the data shows\ndecision(website): Name a start date in the headline only when every system shares it\ndecision(website): Search all groups for a matching shift, because an opposite shift in between split a joint one\ndecision(website): Show the exact bounds under the compare dates and keep plain date fields, since picking whole days is the common case\ndecision(website): Describe the level length as about 10 commits and leave the detector alone, because a stricter rule would drop real short levels\nlearned(website): Radix does not restore focus for a dialog without a trigger, so the sheet remembers its opener\n\nCo-Authored-By: Claude Opus 5.6 <noreply@anthropic.com>\n\n* fix(website): Redact preview emails from parsed data and keep focus\n\nintent(website): Keep addresses out of shared previews without ever breaking the embedded data\ndecision(website): Parse the data and drop email fields and trailer lines, instead of rewriting the raw text with patterns that escaped quotes could break\ndecision(website): Move focus to the active tab when the control that opened the commit sheet is gone\n\nCo-Authored-By: Claude Opus 5.6 <noreply@anthropic.com>\n\n---------\n\nCo-authored-by: Claude Opus 5.6 <noreply@anthropic.com>",
          "timestamp": "2026-12-27T16:43:03+09:00",
          "tree_id": "aaaf8c5545a892ce14626543f0b64877f52fe4b4",
          "url": "https://github.com/yamadashy/repomix/commit/1221dfd8caafd932e45b544f1a7711aa74c3e104"
        },
        "date": 1798357656822,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "Repomix Pack (macOS)",
            "value": 607,
            "range": "±90",
            "unit": "ms",
            "extra": "Median of 30 runs\nQ1: 582ms, Q3: 672ms\nAll times: 515, 517, 535, 567, 568, 577, 579, 582, 585, 586, 589, 590, 590, 593, 595, 607, 619, 627, 640, 651, 667, 671, 672, 729, 752, 784, 796, 805, 806, 1054ms\nRunner: Apple M1 (Virtual) x3\nRuntime: node v26.15.1"
          },
          {
            "name": "Repomix Pack --compress (macOS)",
            "value": 2303,
            "range": "±189",
            "unit": "ms",
            "extra": "Median of 30 runs\nQ1: 2200ms, Q3: 2389ms\nAll times: 1930, 2071, 2103, 2122, 2144, 2171, 2177, 2200, 2222, 2232, 2241, 2244, 2248, 2258, 2283, 2303, 2319, 2340, 2342, 2362, 2373, 2383, 2389, 2423, 2460, 2462, 2591, 2790, 2901, 3114ms\nRunner: Apple M1 (Virtual) x3\nRuntime: node v26.15.1"
          },
          {
            "name": "Repomix Pack --style json (macOS)",
            "value": 658,
            "range": "±125",
            "unit": "ms",
            "extra": "Median of 30 runs\nQ1: 585ms, Q3: 710ms\nAll times: 528, 552, 553, 565, 565, 572, 579, 585, 588, 610, 612, 621, 622, 628, 633, 658, 660, 664, 665, 679, 681, 682, 710, 730, 748, 761, 773, 842, 853, 973ms\nRunner: Apple M1 (Virtual) x3\nRuntime: node v26.15.1"
          },
          {
            "name": "Repomix Pack [Bun] (macOS)",
            "value": 488,
            "range": "±108",
            "unit": "ms",
            "extra": "Median of 30 runs\nQ1: 439ms, Q3: 547ms\nAll times: 416, 418, 418, 420, 423, 426, 429, 439, 453, 470, 471, 474, 476, 481, 482, 488, 488, 490, 496, 514, 519, 531, 547, 605, 606, 625, 654, 667, 690, 698ms\nRunner: Apple M1 (Virtual) x3\nRuntime: bun 1.5.0\nBun/Node: 0.80 (Node median 607ms on the same runner)"
          },
          {
            "name": "Repomix Pack --compress [Bun] (macOS)",
            "value": 1947,
            "range": "±180",
            "unit": "ms",
            "extra": "Median of 30 runs\nQ1: 1895ms, Q3: 2075ms\nAll times: 1789, 1797, 1809, 1827, 1883, 1883, 1883, 1895, 1902, 1907, 1923, 1923, 1924, 1928, 1943, 1947, 1964, 1978, 1980, 2024, 2030, 2038, 2075, 2092, 2158, 2246, 2270, 2398, 2474, 2761ms\nRunner: Apple M1 (Virtual) x3\nRuntime: bun 1.5.0\nBun/Node: 0.85 (Node median 2303ms on the same runner)"
          },
          {
            "name": "Repomix Pack (Linux)",
            "value": 484,
            "range": "±9",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 481ms, Q3: 490ms\nAll times: 477, 478, 479, 481, 481, 481, 481, 483, 484, 484, 484, 484, 486, 488, 489, 490, 491, 492, 494, 503ms\nRunner: Intel(R) Xeon(R) 6975P-C x4\nRuntime: node v26.15.1"
          },
          {
            "name": "Repomix Pack --compress (Linux)",
            "value": 2354,
            "range": "±35",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 2331ms, Q3: 2366ms\nAll times: 2076, 2260, 2264, 2294, 2324, 2331, 2337, 2338, 2342, 2353, 2354, 2356, 2357, 2360, 2360, 2366, 2367, 2368, 2377, 2381ms\nRunner: Intel(R) Xeon(R) 6975P-C x4\nRuntime: node v26.15.1"
          },
          {
            "name": "Repomix Pack --style json (Linux)",
            "value": 508,
            "range": "±5",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 505ms, Q3: 510ms\nAll times: 493, 494, 496, 497, 500, 505, 505, 506, 507, 508, 508, 509, 509, 509, 510, 510, 510, 513, 516, 521ms\nRunner: Intel(R) Xeon(R) 6975P-C x4\nRuntime: node v26.15.1"
          },
          {
            "name": "Repomix Pack [Bun] (Linux)",
            "value": 427,
            "range": "±10",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 421ms, Q3: 431ms\nAll times: 414, 417, 418, 419, 420, 421, 421, 423, 424, 426, 427, 427, 427, 428, 430, 431, 432, 433, 434, 435ms\nRunner: Intel(R) Xeon(R) 6975P-C x4\nRuntime: bun 1.5.0\nBun/Node: 0.88 (Node median 484ms on the same runner)"
          },
          {
            "name": "Repomix Pack --compress [Bun] (Linux)",
            "value": 1750,
            "range": "±149",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 1618ms, Q3: 1767ms\nAll times: 1539, 1543, 1583, 1586, 1594, 1618, 1647, 1723, 1726, 1744, 1750, 1753, 1753, 1761, 1764, 1767, 1768, 1778, 1783, 1827ms\nRunner: Intel(R) Xeon(R) 6975P-C x4\nRuntime: bun 1.5.0\nBun/Node: 0.74 (Node median 2354ms on the same runner)"
          },
          {
            "name": "Repomix Pack (Windows)",
            "value": 707,
            "range": "±22",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 693ms, Q3: 715ms\nAll times: 667, 670, 675, 678, 679, 693, 696, 699, 700, 706, 707, 708, 710, 713, 713, 715, 718, 726, 734, 744ms\nRunner: AMD EPYC 9V45 96-Core Processor                 x4\nRuntime: node v26.15.1"
          },
          {
            "name": "Repomix Pack --compress (Windows)",
            "value": 2468,
            "range": "±39",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 2445ms, Q3: 2484ms\nAll times: 2374, 2409, 2414, 2416, 2422, 2445, 2452, 2456, 2465, 2468, 2468, 2469, 2470, 2470, 2475, 2484, 2485, 2487, 2545, 2547ms\nRunner: AMD EPYC 9V45 96-Core Processor                 x4\nRuntime: node v26.15.1"
          },
          {
            "name": "Repomix Pack --style json (Windows)",
            "value": 707,
            "range": "±30",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 695ms, Q3: 725ms\nAll times: 688, 688, 694, 694, 695, 695, 696, 699, 702, 703, 707, 709, 717, 721, 725, 725, 728, 729, 738, 740ms\nRunner: AMD EPYC 9V45 96-Core Processor                 x4\nRuntime: node v26.15.1"
          },
          {
            "name": "Repomix Pack [Bun] (Windows)",
            "value": 641,
            "range": "±30",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 624ms, Q3: 654ms\nAll times: 595, 604, 613, 616, 619, 624, 630, 631, 633, 634, 641, 642, 648, 650, 652, 654, 655, 656, 656, 658ms\nRunner: AMD EPYC 9V45 96-Core Processor                 x4\nRuntime: bun 1.5.0\nBun/Node: 0.91 (Node median 707ms on the same runner)"
          },
          {
            "name": "Repomix Pack --compress [Bun] (Windows)",
            "value": 1820,
            "range": "±55",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 1794ms, Q3: 1849ms\nAll times: 1655, 1703, 1710, 1758, 1794, 1794, 1802, 1807, 1813, 1815, 1820, 1827, 1831, 1831, 1839, 1849, 1849, 1851, 1886, 1888ms\nRunner: AMD EPYC 9V45 96-Core Processor                 x4\nRuntime: bun 1.5.0\nBun/Node: 0.74 (Node median 2468ms on the same runner)"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "koukun0120@gmail.com",
            "name": "Kazuki Yamada",
            "username": "yamadashy"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "e2289f9b479d8dcd5fe14a0abfe1ec77c5081173",
          "message": "Merge pull request #2198 from yamadashy/yamadashy/remove-comments-batches\n\nperf(core): Batch comment removal and trim lines faster",
          "timestamp": "2026-12-27T17:00:45+09:00",
          "tree_id": "110b5dfa75b6909f5ae2895bb25c8b059a39d3f6",
          "url": "https://github.com/yamadashy/repomix/commit/e2289f9b479d8dcd5fe14a0abfe1ec77c5081173"
        },
        "date": 1798358772102,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "Repomix Pack (macOS)",
            "value": 731,
            "range": "±304",
            "unit": "ms",
            "extra": "Median of 30 runs\nQ1: 599ms, Q3: 903ms\nAll times: 496, 528, 543, 543, 554, 561, 579, 599, 604, 615, 651, 701, 705, 708, 723, 731, 739, 763, 784, 823, 833, 888, 903, 933, 958, 1011, 1043, 1066, 1138, 1194ms\nRunner: Apple M1 (Virtual) x3\nRuntime: node v26.15.1"
          },
          {
            "name": "Repomix Pack --compress (macOS)",
            "value": 2682,
            "range": "±644",
            "unit": "ms",
            "extra": "Median of 30 runs\nQ1: 2340ms, Q3: 2984ms\nAll times: 1893, 1938, 2120, 2166, 2254, 2300, 2331, 2340, 2357, 2375, 2420, 2563, 2593, 2621, 2654, 2682, 2699, 2759, 2844, 2848, 2899, 2980, 2984, 2998, 3009, 3069, 3196, 3288, 3635, 3921ms\nRunner: Apple M1 (Virtual) x3\nRuntime: node v26.15.1"
          },
          {
            "name": "Repomix Pack --style json (macOS)",
            "value": 826,
            "range": "±303",
            "unit": "ms",
            "extra": "Median of 30 runs\nQ1: 640ms, Q3: 943ms\nAll times: 524, 526, 527, 574, 580, 594, 618, 640, 663, 682, 700, 737, 741, 792, 801, 826, 864, 869, 888, 890, 914, 940, 943, 967, 970, 978, 986, 1097, 1142, 1303ms\nRunner: Apple M1 (Virtual) x3\nRuntime: node v26.15.1"
          },
          {
            "name": "Repomix Pack [Bun] (macOS)",
            "value": 603,
            "range": "±148",
            "unit": "ms",
            "extra": "Median of 30 runs\nQ1: 497ms, Q3: 645ms\nAll times: 420, 425, 439, 445, 466, 489, 492, 497, 520, 522, 526, 527, 553, 590, 601, 603, 603, 604, 614, 617, 620, 641, 645, 717, 727, 818, 861, 911, 916, 989ms\nRunner: Apple M1 (Virtual) x3\nRuntime: bun 1.5.0\nBun/Node: 0.82 (Node median 731ms on the same runner)"
          },
          {
            "name": "Repomix Pack --compress [Bun] (macOS)",
            "value": 2239,
            "range": "±426",
            "unit": "ms",
            "extra": "Median of 30 runs\nQ1: 1964ms, Q3: 2390ms\nAll times: 1662, 1711, 1811, 1837, 1842, 1880, 1888, 1964, 1989, 2072, 2077, 2104, 2124, 2219, 2227, 2239, 2241, 2250, 2252, 2256, 2256, 2276, 2390, 2433, 2499, 2933, 3036, 3278, 3350, 3613ms\nRunner: Apple M1 (Virtual) x3\nRuntime: bun 1.5.0\nBun/Node: 0.83 (Node median 2682ms on the same runner)"
          },
          {
            "name": "Repomix Pack (Linux)",
            "value": 467,
            "range": "±20",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 463ms, Q3: 483ms\nAll times: 457, 458, 462, 463, 463, 463, 464, 466, 466, 466, 467, 468, 469, 469, 479, 483, 511, 514, 523, 618ms\nRunner: Intel(R) Xeon(R) 6973P-C x4\nRuntime: node v26.15.1"
          },
          {
            "name": "Repomix Pack --compress (Linux)",
            "value": 2216,
            "range": "±93",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 2191ms, Q3: 2284ms\nAll times: 2037, 2043, 2106, 2158, 2183, 2191, 2195, 2200, 2204, 2210, 2216, 2223, 2234, 2249, 2255, 2284, 2287, 2318, 2521, 2554ms\nRunner: Intel(R) Xeon(R) 6973P-C x4\nRuntime: node v26.15.1"
          },
          {
            "name": "Repomix Pack --style json (Linux)",
            "value": 492,
            "range": "±10",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 485ms, Q3: 495ms\nAll times: 474, 474, 477, 478, 484, 485, 486, 486, 486, 489, 492, 492, 493, 493, 493, 495, 515, 531, 533, 551ms\nRunner: Intel(R) Xeon(R) 6973P-C x4\nRuntime: node v26.15.1"
          },
          {
            "name": "Repomix Pack [Bun] (Linux)",
            "value": 406,
            "range": "±13",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 405ms, Q3: 418ms\nAll times: 391, 402, 403, 403, 404, 405, 405, 405, 405, 406, 406, 408, 409, 410, 410, 418, 445, 461, 462, 472ms\nRunner: Intel(R) Xeon(R) 6973P-C x4\nRuntime: bun 1.5.0\nBun/Node: 0.87 (Node median 467ms on the same runner)"
          },
          {
            "name": "Repomix Pack --compress [Bun] (Linux)",
            "value": 1663,
            "range": "±186",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 1547ms, Q3: 1733ms\nAll times: 1488, 1500, 1504, 1522, 1532, 1547, 1639, 1645, 1648, 1649, 1663, 1666, 1672, 1687, 1706, 1733, 1791, 1858, 1899, 1921ms\nRunner: Intel(R) Xeon(R) 6973P-C x4\nRuntime: bun 1.5.0\nBun/Node: 0.75 (Node median 2216ms on the same runner)"
          },
          {
            "name": "Repomix Pack (Windows)",
            "value": 967,
            "range": "±14",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 956ms, Q3: 970ms\nAll times: 947, 947, 952, 952, 952, 956, 960, 961, 963, 964, 967, 967, 967, 968, 970, 970, 971, 971, 980, 981ms\nRunner: AMD EPYC 7763 64-Core Processor                 x4\nRuntime: node v26.15.1"
          },
          {
            "name": "Repomix Pack --compress (Windows)",
            "value": 3746,
            "range": "±36",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 3725ms, Q3: 3761ms\nAll times: 3719, 3720, 3721, 3722, 3723, 3725, 3728, 3743, 3744, 3745, 3746, 3751, 3751, 3752, 3753, 3761, 3774, 3783, 3787, 3799ms\nRunner: AMD EPYC 7763 64-Core Processor                 x4\nRuntime: node v26.15.1"
          },
          {
            "name": "Repomix Pack --style json (Windows)",
            "value": 983,
            "range": "±19",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 975ms, Q3: 994ms\nAll times: 965, 965, 972, 972, 973, 975, 978, 978, 979, 980, 983, 986, 986, 988, 988, 994, 999, 1004, 1015, 1018ms\nRunner: AMD EPYC 7763 64-Core Processor                 x4\nRuntime: node v26.15.1"
          },
          {
            "name": "Repomix Pack [Bun] (Windows)",
            "value": 868,
            "range": "±14",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 861ms, Q3: 875ms\nAll times: 837, 847, 851, 854, 858, 861, 863, 863, 864, 867, 868, 871, 871, 872, 873, 875, 881, 887, 893, 901ms\nRunner: AMD EPYC 7763 64-Core Processor                 x4\nRuntime: bun 1.5.0\nBun/Node: 0.90 (Node median 967ms on the same runner)"
          },
          {
            "name": "Repomix Pack --compress [Bun] (Windows)",
            "value": 2742,
            "range": "±215",
            "unit": "ms",
            "extra": "Median of 20 runs\nQ1: 2570ms, Q3: 2785ms\nAll times: 2473, 2483, 2486, 2501, 2542, 2570, 2666, 2716, 2722, 2737, 2742, 2750, 2755, 2755, 2759, 2785, 2791, 2809, 2813, 2863ms\nRunner: AMD EPYC 7763 64-Core Processor                 x4\nRuntime: bun 1.5.0\nBun/Node: 0.73 (Node median 3746ms on the same runner)"
          }
        ]
      }
    ]
  }
}