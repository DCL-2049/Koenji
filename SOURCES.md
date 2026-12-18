# Kōenji · sources and credits

## City geometry

City data adapted from **3D都市モデル（Project PLATEAU）杉並区（2023年度）**, Ministry of Land, Infrastructure, Transport and Tourism, Japan (MLIT), Project PLATEAU. Licensed under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). See the [Suginami data package](https://www.geospatial.jp/ckan/dataset/plateau-13115-suginami-ku-2023), [catalogue entry](https://search.ckan.jp/datasets/www.geospatial.jp__ckan__dataset%3Aplateau-13115-suginami-ku-2023) and [PLATEAU reuse terms](https://www.mlit.go.jp/plateau/site-policy/).

The files `src/district.json` and `src/horizon.json` are adapted extracts. Changes include selecting a neighborhood, transforming coordinates into a flat station frame in metres, simplifying outlines, quantizing heights, clipping roads and extracting roof and wall geometry. They contain 496 nearby and 559 background building records, including 226 with detailed models, plus 77 road shapes. Some records are replaced, screened or trimmed to clear the hand-built station and bus routes. The game adds procedural facades, lights, signs, plants, street furniture and traffic. These changes and the resulting illustrations are by the scene authors. MLIT and JR East have not endorsed this reconstruction.

## Station layout and landmarks

These links document visual research. The published plans and commercial signage informed newly drawn textures and geometry. Dates differ across the references.

- [JR East station plan](https://www.jreast.co.jp/en/e/stations/e663.html), [Eco-Mo accessible route diagram](https://www.ecomo-rakuraku.jp/static/stationmap/pdf/22671.pdf), [2010 platform advertising layout, p. 4](https://koutsu-navi.com/wp-content/uploads/2010/03/koenjiRS_2010-0330.pdf#page=4) and [car positions for each stair, escalator and lift](https://wadattsu261.com/content/koenji-chuorapid-chuoslowhome-info/) informed the staggered platforms, directions of travel and connections between levels.
- The [station walk](https://tren.hatenablog.com/entry/jc07), [station photographs](https://sta.nuttari.net/jre/chuo/koenji), [Kōenji lift and concourse views](https://ameblo.jp/largolargolargo5555/entry-12749819835.html) and [locker photograph](https://coin-locker.net/wp-content/uploads/2019/06/DSC04978.jpg) guided the passages, machines and finishes. The lift cars combine exterior observations with inferred internal details. [Asagaya](https://ameblo.jp/kebuemon2020/entry-12643039769.html) and [Kichijōji](https://norikaemap.com/kichijoji/1103) informed details missing in the Kōenji views.
- [JR East platform barrier program](https://www.jreast.co.jp/press/2025/20260312_ho02.pdf), [rapid platform installations](https://suginami.goguynet.jp/2026/05/24/platform-doors-koenji/) and [Green Car views](https://rail.hobidas.com/feature/482473/) informed the train and gate models. The [regional rail map](https://www.jreast.co.jp/E/info/map_a4ol.pdf) is the reference for a redrawn subset of lines.
- The ticket-hall shops draw on the [JR East article](https://media.jreast.co.jp/articles/784), [sweets counter](https://omise.ekinaka-saiji.com/search/322), [Beck’s](https://shop.jr-cross.co.jp/eki/spot/detail?code=f1590), [Little Mermaid](https://shop.jr-cross.co.jp/eki/spot/detail?code=f9820), [NewDays](https://shop.jr-cross.co.jp/eki/spot/detail?code=1040117) and [flower market](https://www.aoyamaflowermarket.com/category/SHOP126/). The displays and interiors are interpretations.
- Exterior landmarks use [Hotel Mets, p. 2](https://hotelmets.jp/pdf/pamphlet/hotelmets_koenji_pamphlet.pdf#page=2), the [north plaza map](https://www.kanekoen.co.jp/company/map01.pdf), [Junjō shopping street](https://www.kouenji.or.jp/map/), [PAL arcade](https://www.koenji-pal.jp/about), [Awa Odori district map](https://www.koenji-awaodori.com/common/images/pamphlet61.pdf#page=11), [store photography](https://koenji.keizai.biz/headline/1580/) and [local access directions](https://kemuriba.jp/access.html).
- The buses draw on [Kantō](https://exhaust-note.seesaa.net/article/519896099.html) and [Keiō](https://sonzinc.hatenablog.jp/entry/2025/12/13/000000) photographs. Signs reference [north exit 高60](https://www.navitime.co.jp/poi?node=00055103) and [south exit 高45](https://transfer.navitime.biz/bus-navi/pc/diagram/BusAboardMap?date=2026-12-06&stCode=00020336). Movements and times are simulated.

## Travel posters inside the station

The eight photographs packed into `src/album.webp` are from Wikimedia Commons under [CC0 1.0](https://creativecommons.org/publicdomain/zero/1.0/). They have been resized and used in custom layouts. All other sign graphics and material patterns are generated in the project. The lighting uses reflections captured from the scene.

| Atlas key | Photograph | Author |
| --- | --- | --- |
| fuji | [View from Nakanokuratouge.jpg](https://commons.wikimedia.org/wiki/File:View_from_Nakanokuratouge.jpg) | Sablier de Verrie |
| hanabi | [Okazaki-Hanabitaikai-2015-5.jpg](https://commons.wikimedia.org/wiki/File:Okazaki-Hanabitaikai-2015-5.jpg) | Evelyn-rose |
| aki | [蓼科高原 紅葉.JPG](https://commons.wikimedia.org/wiki/File:%E8%93%BC%E7%A7%91%E9%AB%98%E5%8E%9F_%E7%B4%85%E8%91%89.JPG) | C1815 |
| maru | [Tokyo station night.jpg](https://commons.wikimedia.org/wiki/File:Tokyo_station_night.jpg) | Procrastinator acc |
| sakura | [Sakura in Sen river Setagaya Tokyo 01.jpg](https://commons.wikimedia.org/wiki/File:Sakura_in_Sen_river_Setagaya_Tokyo_01.jpg) | Kirin7739 |
| sea | [Enoshima Beach.jpg](https://commons.wikimedia.org/wiki/File:Enoshima_Beach.jpg) | Trần Nguyễn Minh Huy |
| rapid | [JRE Series-E233-T4 12cars.jpg](https://commons.wikimedia.org/wiki/File:JRE_Series-E233-T4_12cars.jpg) | MaedaAkihiko |
| e5 | [Hayabusa Shinkansen approaching to the platform of Sendai station from Tokyo.jpg](https://commons.wikimedia.org/wiki/File:Hayabusa_Shinkansen_approaching_to_the_platform_of_Sendai_station_from_Tokyo.jpg) | Robert von Oliva (Naruciakk) |

## Reference viewers

The independent photographs in `Koenji-photos.html` retain their individual licenses. Each is displayed with its author, source and license beside a separate render. The photographs are not used as textures. Source bytes are preserved from the Commons files or published previews. The older rolling-stock views illustrate the train families and can show other locations.

| Commons photograph | Author | Terms |
| --- | --- | --- |
| [JR East Kōenji Station Gate, Suginami 20240122.jpg](https://commons.wikimedia.org/wiki/File:JR_East_K%C5%8Denji_Station_Gate%2C_Suginami_20240122.jpg) | Mister0124 | [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/) |
| [JR East Kōenji Station Vending Machine, Suginami.jpg](https://commons.wikimedia.org/wiki/File:JR_East_K%C5%8Denji_Station_Vending_Machine%2C_Suginami.jpg) | Mister0124 | [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/) |
| [Koenji Station Chuo Line Rapid half-landing.jpg](https://commons.wikimedia.org/wiki/File:Koenji_Station_Chuo_Line_Rapid_half-landing.jpg) | Rsa | [CC BY-SA 3.0](https://creativecommons.org/licenses/by-sa/3.0/) |
| [JR East Kōenji Station Platform 3・4, Suginami 20240123.jpg](https://commons.wikimedia.org/wiki/File:JR_East_K%C5%8Denji_Station_Platform_3%E3%83%BB4%2C_Suginami_20240123.jpg) | Mister0124 | [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/) |
| [Series-E233-0 Inside.jpg](https://commons.wikimedia.org/wiki/File:Series-E233-0_Inside.jpg) | MaedaAkihiko | [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/) |
| [JR-EastE231-0-001.jpg](https://commons.wikimedia.org/wiki/File:JR-EastE231-0-001.jpg) | The RW Place | [CC BY-SA 3.0](https://creativecommons.org/licenses/by-sa/3.0/) |
| [JR East Kōenji Station Platform 1・2, Suginami 20240123.jpg](https://commons.wikimedia.org/wiki/File:JR_East_K%C5%8Denji_Station_Platform_1%E3%83%BB2%2C_Suginami_20240123.jpg) | Mister0124 | [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/) |
| [South of Kōenji Station, Suginami, Tokyo - Apr 1, 2023 (1).jpg](https://commons.wikimedia.org/wiki/File:South_of_K%C5%8Denji_Station%2C_Suginami%2C_Tokyo_-_Apr_1%2C_2023_%281%29.jpg) | nakashi | [CC BY-SA 2.0](https://creativecommons.org/licenses/by-sa/2.0/) |
| [At Kōenji Station, Kōenji, Suginami, Tokyo, Japan, 2024 May.jpg](https://commons.wikimedia.org/wiki/File:At_K%C5%8Denji_Station%2C_K%C5%8Denji%2C_Suginami%2C_Tokyo%2C_Japan%2C_2024_May.jpg) | Ximonic (Simo Räsänen) | [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/) |

The supplied frame strip and three stills are included in `Koenji-comparison.html` for the requester’s private comparison. They are separate from the 3D scene. Exclude that viewer when distributing the project unless you hold permission for those frames.

## Code, lettering and sound

- [Three.js](https://github.com/mrdoob/three.js) under the MIT license. The full text is included in `THIRD-PARTY.txt` and in the portable HTML.
- [Noto Sans JP](https://github.com/google/fonts/tree/main/ofl/notosansjp) and [Noto Sans KR](https://github.com/google/fonts/tree/main/ofl/notosanskr) from Google Fonts, subset to WOFF2 for this scene. The license is [SIL OFL 1.1](src/NotoSansJP-OFL.txt). The source variable TTF SHA-256 digests are listed below.
- [Field recording credits and edits](src/audio/CREDITS.txt). The original sounds from Japan are CC0 or CC BY 4.0. They include Tokyo, Akihabara and Kashiwa recordings. The mix is a reconstruction. It does not establish Kōenji’s actual announcements, exact chimes or timetable.

```text
c2f3b4d463500a2ddcd3849cded1fceeb9fd6d1c32e6cbecd568453ba50fc68f  NotoSansJP[wght].ttf
194018e6b2b293a7964f037b25c0249ce1418bc9ab3c971060a03aa57861e252  NotoSansKR[wght].ttf
```
