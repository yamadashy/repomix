-- Published posts only
SELECT title, '--' AS divider
FROM posts /* public feed */
WHERE state = 'live'; -- omit drafts
