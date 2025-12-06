-- Useful queries for Event Management System

-- 1. Get all upcoming events with available seats
SELECT 
    event_id,
    event_name,
    event_date,
    event_time,
    venue,
    capacity,
    registered_count,
    (capacity - registered_count) AS available_seats
FROM events
WHERE status = 'upcoming' 
    AND event_date >= CURDATE()
    AND registered_count < capacity
ORDER BY event_date ASC;

-- 2. Get all registrations for a specific event
SELECT 
    r.registration_id,
    p.first_name,
    p.last_name,
    p.email,
    p.phone,
    r.registration_date,
    r.status,
    r.payment_status
FROM registrations r
JOIN participants p ON r.participant_id = p.participant_id
WHERE r.event_id = 1
ORDER BY r.registration_date DESC;

-- 3. Get participant's event history
SELECT 
    e.event_name,
    e.event_date,
    e.venue,
    r.registration_date,
    r.status,
    r.payment_status
FROM registrations r
JOIN events e ON r.event_id = e.event_id
WHERE r.participant_id = 1
ORDER BY e.event_date DESC;

-- 4. Get event statistics
SELECT 
    COUNT(*) AS total_events,
    SUM(CASE WHEN status = 'upcoming' THEN 1 ELSE 0 END) AS upcoming_events,
    SUM(CASE WHEN status = 'completed' THEN 1 ELSE 0 END) AS completed_events,
    SUM(registered_count) AS total_registrations,
    AVG(registered_count) AS avg_registrations_per_event
FROM events;

-- 5. Get popular events (by registration count)
SELECT 
    event_name,
    event_date,
    capacity,
    registered_count,
    ROUND((registered_count / capacity * 100), 2) AS occupancy_percentage
FROM events
WHERE status = 'upcoming'
ORDER BY registered_count DESC
LIMIT 10;

-- 6. Get participants who registered for multiple events
SELECT 
    p.participant_id,
    p.first_name,
    p.last_name,
    p.email,
    COUNT(r.registration_id) AS events_registered
FROM participants p
JOIN registrations r ON p.participant_id = r.participant_id
GROUP BY p.participant_id, p.first_name, p.last_name, p.email
HAVING COUNT(r.registration_id) > 1
ORDER BY events_registered DESC;

-- 7. Get revenue by event (assuming payment_status 'completed' means paid)
SELECT 
    e.event_id,
    e.event_name,
    COUNT(CASE WHEN r.payment_status = 'completed' THEN 1 END) AS paid_registrations,
    COUNT(CASE WHEN r.payment_status = 'pending' THEN 1 END) AS pending_payments
FROM events e
LEFT JOIN registrations r ON e.event_id = r.event_id
GROUP BY e.event_id, e.event_name
ORDER BY paid_registrations DESC;

-- 8. Find events with low attendance (less than 30% capacity)
SELECT 
    event_name,
    event_date,
    capacity,
    registered_count,
    ROUND((registered_count / capacity * 100), 2) AS occupancy_percentage
FROM events
WHERE status = 'upcoming'
    AND (registered_count / capacity * 100) < 30
ORDER BY event_date ASC;

-- 9. Get monthly event distribution
SELECT 
    DATE_FORMAT(event_date, '%Y-%m') AS month,
    COUNT(*) AS event_count,
    SUM(registered_count) AS total_registrations
FROM events
GROUP BY DATE_FORMAT(event_date, '%Y-%m')
ORDER BY month DESC;

-- 10. Search events by category and date range
SELECT 
    event_id,
    event_name,
    description,
    event_date,
    event_time,
    venue,
    category,
    (capacity - registered_count) AS available_seats
FROM events
WHERE category = 'Technology'
    AND event_date BETWEEN '2025-01-01' AND '2025-12-31'
    AND status = 'upcoming'
ORDER BY event_date ASC;
