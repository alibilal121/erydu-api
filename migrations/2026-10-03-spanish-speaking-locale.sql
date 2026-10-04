-- Fill only missing Spanish speaking locales and preserve every existing locale and ID.
SET NAMES utf8mb4;
UPDATE exercises e
JOIN lessons l ON l.id=e.lesson_id
JOIN units u ON u.id=l.unit_id
SET e.metadata=JSON_SET(COALESCE(e.metadata,JSON_OBJECT()),'$.lang','es-ES')
WHERE u.course_id='spanish-explorer' AND e.type='speaking'
AND (e.metadata IS NULL OR (JSON_VALID(e.metadata) AND JSON_TYPE(e.metadata)='OBJECT'))
AND (JSON_UNQUOTE(JSON_EXTRACT(e.metadata,'$.lang')) IS NULL
     OR JSON_UNQUOTE(JSON_EXTRACT(e.metadata,'$.lang')) IN ('','null'));
