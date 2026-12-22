# The journey across Japan

Every finished lesson moves the learner's train from Naha to Wakkanai. The 18 stops, with their phrases, food and facts, are in `src/lib/journey/cities.ts`. The last stop is at 164 lessons, which is all of N5 and N4.

- **Position** is the number of finished lessons, of any course. Nothing extra is stored, so learners who were here before the journey start at the right place.
- **Stamps** are pressed by the learner on the city's page. They are rows in `LearnerStamp` with the key `city:<name>`. The Progress page counts only the other stamps.
- **Stops not reached yet** keep their secret. The map names only the next one.
- **Moving `at`** moves learners between cities. Moving it later can take a city away from someone who has been there.
- **The map** is made by `scripts/build-journey-map.ts` from Natural Earth (public domain).

## What still needs a native speaker

The phrases and facts were checked against the pages below. No native speaker, and nobody from these cities, has read them or heard the recordings. The recordings come from the same voice as the rest of the app, which speaks with a Tokyo accent. The city page says so.

## Sources

"Seen in search results" means that the page itself was not opened. "Common knowledge" has no source yet.

| Stop | Phrase | Food and facts |
| --- | --- | --- |
| Naha | ryukyushimpo.jp/style/article/mabuiroad-vol1.html | Soba: maff.go.jp, local dishes, 47_20_okinawa. Ferry, 25 hours: trafficnews.jp/post/82309 |
| Kagoshima | kagoshimaben-kentei.com/jaddo/おやっとさあ | mujyaki.co.jp/shirokuma/about |
| Kumamoto | kumanichi.com/articles/15762 | Dango: maff.go.jp, local dishes, ikinaridango. 武者返し: seen in search results |
| Fukuoka | news.mynavi.jp/article/20130708-a044 | Origin of kaedama: seen in search results (Wikipedia 替え玉, marutai.co.jp) |
| Hiroshima | pecomag.jp/16141 | Gate: japan-stroll.com/guide/know/why-torii-not-fall. Okonomiyaki: common knowledge |
| Takamatsu | enryu-ji.or.jp/kagawa-hougen | Bridge: toretabi.jp/railway_info/entry-23669.html. うどん県: seen in search results |
| Osaka | matcha-jp.com/jp/175 | aiduya.com/about |
| Kyoto | fun-japan.jp/jp/articles/14126 | Pagoda: ja.kyoto.travel (法観寺). Yatsuhashi: common knowledge |
| Kanazawa | kanazawa-museum.jp/minzoku/kanazawa/04words.html | Gold leaf: gov-online.go.jp, October 2022. Ropes on the pines: japanheritage.jp, Kenrokuen. Ice cream: seen in search results |
| Nagoya | dictionary.sanseido-publ.co.jp/column/chiikigo099 | Shachi: nagoyajo.city.nagoya.jp/guide/kinshachi. Hitsumabushi: seen in search results |
| Shizuoka | momenblog.com/wp/interesting-shizuoka-dialect | maff.go.jp, area stories, shizuoka |
| Tokyo | intojapanwaraku.com/rock/culture-rock/106731 | Tower: seen in search results (online.bunka.go.jp/heritages/detail/206677). Monjayaki: common knowledge |
| Sendai | news.mynavi.jp/article/hougen-1 | Beef tongue: kisuke.co.jp/kobanashi_gyutan_history. Tanabata in August: seen in search results |
| Morioka | jlogos.com/d063/8607425.html | 15 bowls: tohokukanko.jp/attractions/detail_1004478.html. The lid: pome229s.com/morioka-wankosoba |
| Aomori | intojapanwaraku.com/culture/80912 | Apples: aomori-ringo.or.jp/overview/volume. Nebuta: aomori-tourism.com/event/detail_15.html |
| Hakodate | livejapan.com, article-a1000402 | Tunnel: jrhokkaido.co.jp/network/seikan/01.html. City fish: seen in search results |
| Sapporo | livejapan.com, article-a1000402 | Ramen: tabi-mag.jp/ho1214. Festival: snowfes.com/about/history |
| Wakkanai | livejapan.com, article-a1000402 | Octopus: nishinippon.co.jp/item/n/663237. Station and Cape Soya: jrhokkaido.co.jp/soyasen/wakkanai.html |
