WITH RECURSIVE calendar(date) AS (
    SELECT '2000-01-01'

    UNION ALL

    SELECT date(date, '+1 day')
    FROM calendar
    WHERE date < '2099-12-31'
)
INSERT INTO dates (date)
SELECT CAST(strftime('%Y%m%d', date) AS INTEGER)
FROM calendar;