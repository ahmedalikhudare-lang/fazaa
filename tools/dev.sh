#!/bin/sh
# يسوي dev.html (نسخة المطور) من index.html: نفس الموقع، ومعه شريط المطور
cd "$(dirname "$0")/.."
sed -e 's#</title>#</title>\n<meta name="robots" content="noindex">#;s#<title>فزعة#<title>فزعة المطور#' index.html > dev.html
