#!/usr/bin/env bash
# Usage: tools/check-ics.sh [path-to-ics]
f="${1:-aryan-mahima-wedding.ics}"; ok=1
bare=$(LC_ALL=C grep -c -v $'\r$' "$f"); [ "$bare" -eq 0 ] && echo "PASS CRLF on every line" || { echo "FAIL $bare lines without CRLF"; ok=0; }
[ "$(tail -c2 "$f" | xxd -p)" = "0d0a" ] && echo "PASS ends with CRLF" || { echo "FAIL missing final CRLF"; ok=0; }
long=$(tr -d '\r' < "$f" | awk 'length>75' | wc -l); [ "$long" -eq 0 ] && echo "PASS no line over 75 chars" || { echo "FAIL $long long lines"; ok=0; }
[ "$(grep -c '^UID:' "$f")" -eq 2 ] && echo "PASS 2 UIDs" || { echo "FAIL UID count"; ok=0; }
# UIDs must never change once guests have the file: a new UID makes a duplicate event.
grep -q $'^UID:6d4868dd-77d6-42c0-8948-889e2f21f476@aryan-mahima\r' "$f" && echo "PASS wedding UID unchanged" || { echo "FAIL wedding UID changed"; ok=0; }
grep -q $'^UID:85454b27-3e3f-4f7d-8031-cac6cfb47612@aryan-mahima\r' "$f" && echo "PASS reminder UID unchanged" || { echo "FAIL reminder UID changed"; ok=0; }
[ "$(grep -c '^DTSTAMP:' "$f")" -eq 2 ] && echo "PASS 2 DTSTAMPs" || { echo "FAIL DTSTAMP count"; ok=0; }
grep -q $'^DTSTART;VALUE=DATE:20270313\r' "$f" && grep -q $'^DTEND;VALUE=DATE:20270315\r' "$f" && echo "PASS wedding all-day 13-14 Mar (DTEND 15 Mar, exclusive)" || { echo "FAIL wedding dates"; ok=0; }
grep -q $'^DTSTART;VALUE=DATE:20270110\r' "$f" && grep -q $'^DTEND;VALUE=DATE:20270111\r' "$f" && echo "PASS reminder all-day 10 Jan" || { echo "FAIL reminder dates"; ok=0; }
[ "$(grep -c $'^SEQUENCE:2\r' "$f")" -eq 2 ] && echo "PASS both updated events SEQUENCE 2" || { echo "FAIL SEQUENCE"; ok=0; }
grep -q $'^SUMMARY:Mahima & Aryan\'s Wedding (13th Mar)\r' "$f" && echo "PASS wedding event title shows 13th Mar" || { echo "FAIL wedding event title"; ok=0; }
grep -q $'^SUMMARY:Book tickets: Mahima & Aryan\'s wedding (10th Jan)\r' "$f" && echo "PASS ticket reminder title shows 10th Jan" || { echo "FAIL ticket reminder title"; ok=0; }
grep -q $'^DESCRIPTION:Time to book travel for the wedding in Nagpur on 13th-\r' "$f" && grep -q $'^ 14th March.\r' "$f" && echo "PASS ticket reminder description shows both days" || { echo "FAIL ticket reminder description"; ok=0; }
grep -q $'^TRIGGER:PT10H\r' "$f" && echo "PASS VALARM at 10:00 on the reminder day" || { echo "FAIL VALARM"; ok=0; }
[ $ok -eq 1 ] && echo "ALL GOOD" || exit 1
