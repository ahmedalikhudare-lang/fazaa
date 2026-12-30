#!/bin/sh
# يسوي dev.html (نسخة المطور) من index.html: نفس الموقع ومعه الحركات
cd "$(dirname "$0")/.."
sed -e 's#</title>#</title>\n<meta name="robots" content="noindex">#;s#<title>فزعة#<title>فزعة المطور#' -e 's#<link rel="stylesheet" href="css/study.css">#&<link rel="stylesheet" href="css/motion.css">#' -e 's#^<script type="module" src="js/main.js"#<script type="module" src="js/motion.js"></script>\n&#' index.html > dev.html
