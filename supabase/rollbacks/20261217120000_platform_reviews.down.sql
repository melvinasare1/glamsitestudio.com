-- Undo 20261217120000_platform_reviews.sql.
-- Revert the app code first: the dashboard review panel, the admin reviews
-- page, the review-request schedule and the home page reviews section all
-- read these tables (each fails quietly, but the schedule would log errors).
-- Loses every owner review and the record of who was asked.

drop table public.platform_review_requests;
drop table public.platform_reviews;
