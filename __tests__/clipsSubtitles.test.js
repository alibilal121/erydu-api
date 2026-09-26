const { parseSubtitles } = require('../services/clips/subtitles');

test('parses SRT with CRLF, BOM, tags and multi-line cues', () => {
  const srt = '﻿1\r\n00:00:01,000 --> 00:00:02,500\r\n<i>你好</i>\r\n世界\r\n\r\n2\r\n00:00:03,000 --> 00:00:04,000\r\n{\\an8}再见\r\n';
  expect(parseSubtitles(srt)).toEqual([
    { start_ms: 1000, end_ms: 2500, text: '你好 世界' },
    { start_ms: 3000, end_ms: 4000, text: '再见' },
  ]);
});

test('parses WebVTT with header, NOTE, cue ids, settings and hour-less times', () => {
  const vtt = `WEBVTT Kind: captions

NOTE made by hand

intro
00:01.500 --> 00:03.000 align:start position:0%
Hola, <c.yellow>¿cómo</c> estás?

01:00:00.000 --> 01:00:01.250
مرحبا
`;
  expect(parseSubtitles(vtt)).toEqual([
    { start_ms: 1500, end_ms: 3000, text: 'Hola, ¿cómo estás?' },
    { start_ms: 3600000, end_ms: 3601250, text: 'مرحبا' },
  ]);
});

test('applies offset, drops empty/invalid cues and rolling duplicates', () => {
  const srt = `1
00:00:01,000 --> 00:00:02,000
hello

2
00:00:02,000 --> 00:00:03,000
hello

3
00:00:05,000 --> 00:00:04,000
backwards

4
00:00:06,000 --> 00:00:07,000

`;
  expect(parseSubtitles(srt, { offsetMs: 500 })).toEqual([{ start_ms: 1500, end_ms: 2500, text: 'hello' }]);
});

test('non-subtitle input yields nothing', () => {
  expect(parseSubtitles('just some text')).toEqual([]);
});
