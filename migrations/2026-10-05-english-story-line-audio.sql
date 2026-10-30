-- Switch these new unit stories to character-specific dialogue recordings.
UPDATE stories SET audio_url=NULL WHERE id IN ('read-eng-a1-u01-01','read-eng-a1-u02-01','read-eng-a1-u03-01','read-eng-a1-u04-01','read-eng-a1-u05-01','read-eng-a1-u06-01','read-eng-a1-u07-01','read-eng-a1-u08-01','read-eng-a1-u09-01','read-eng-a1-u10-01');
UPDATE story_lines SET audio_url='https://erydu.com/story-audio/read-eng-a1-u01-01/read-eng-a1-u01-01-l01.mp3' WHERE id='read-eng-a1-u01-01-l01' AND story_id='read-eng-a1-u01-01';
UPDATE story_lines SET audio_url='https://erydu.com/story-audio/read-eng-a1-u01-01/read-eng-a1-u01-01-l02.mp3' WHERE id='read-eng-a1-u01-01-l02' AND story_id='read-eng-a1-u01-01';
UPDATE story_lines SET audio_url='https://erydu.com/story-audio/read-eng-a1-u01-01/read-eng-a1-u01-01-l03.mp3' WHERE id='read-eng-a1-u01-01-l03' AND story_id='read-eng-a1-u01-01';
UPDATE story_lines SET audio_url='https://erydu.com/story-audio/read-eng-a1-u01-01/read-eng-a1-u01-01-l04.mp3' WHERE id='read-eng-a1-u01-01-l04' AND story_id='read-eng-a1-u01-01';
UPDATE story_lines SET audio_url='https://erydu.com/story-audio/read-eng-a1-u01-01/read-eng-a1-u01-01-l05.mp3' WHERE id='read-eng-a1-u01-01-l05' AND story_id='read-eng-a1-u01-01';
UPDATE story_lines SET audio_url='https://erydu.com/story-audio/read-eng-a1-u01-01/read-eng-a1-u01-01-l06.mp3' WHERE id='read-eng-a1-u01-01-l06' AND story_id='read-eng-a1-u01-01';
UPDATE story_lines SET audio_url='https://erydu.com/story-audio/read-eng-a1-u01-01/read-eng-a1-u01-01-l07.mp3' WHERE id='read-eng-a1-u01-01-l07' AND story_id='read-eng-a1-u01-01';
UPDATE story_lines SET audio_url='https://erydu.com/story-audio/read-eng-a1-u01-01/read-eng-a1-u01-01-l08.mp3' WHERE id='read-eng-a1-u01-01-l08' AND story_id='read-eng-a1-u01-01';