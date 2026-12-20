#!/usr/bin/env bash
# Usage: tools/check-ics.sh [path-to-ics]
f="${1:-aryan-mahima-wedding.ics}"; ok=1
bare=$(LC_ALL=C grep -c -v $'\r$' "$f"); [ "$bare" -eq 0 ] && echo "PASS CRLF on every line" || { echo "FAIL $bare lines without CRLF"; ok=0; }
[ "$(tail -c2 "$f" | xxd -p)" = "0d0a" ] && echo "PASS ends with CRLF" || { echo "FAIL missing final CRLF"; ok=0; }
long=$(tr -d '\r' < "$f" | awk 'length>75' | wc -l); [ "$long" -eq 0 ] && echo "PASS no line over 75 chars" || { echo "FAIL $long long lines"; ok=0; }
[ "$(grep -c '^UID:' "$f")" -eq 2 ] && echo "PASS 2 UIDs" || { echo "FAIL UID count"; ok=0; }
[ "$(grep -c '^DTSTAMP:' "$f")" -eq 2 ] && echo "PASS 2 DTSTAMPs" || { echo "FAIL DTSTAMP count"; ok=0; }
grep -q $'^DTEND;VALUE=DATE:20270315\r' "$f" && echo "PASS all-day DTEND is 15 Mar (exclusive)" || { echo "FAIL DTEND"; ok=0; }
grep -q $'^DTSTART:20270110T041500Z\r' "$f" && echo "PASS reminder 04:15Z = 09:45 IST" || { echo "FAIL reminder time"; ok=0; }
grep -q $'^TRIGGER:PT0S\r' "$f" && echo "PASS VALARM present" || { echo "FAIL VALARM"; ok=0; }
[ $ok -eq 1 ] && echo "ALL GOOD" || exit 1
