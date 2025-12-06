-- Event Management System Database Schema

-- Drop existing tables if they exist
DROP TABLE IF EXISTS registrations;
DROP TABLE IF EXISTS participants;
DROP TABLE IF EXISTS events;
DROP TABLE IF EXISTS admins;

-- Admins table
CREATE TABLE admins (
    admin_id INT PRIMARY KEY AUTO_INCREMENT,
    username VARCHAR(50) UNIQUE NOT NULL,
    password VARCHAR(255) NOT NULL,
    email VARCHAR(100) UNIQUE NOT NULL,
    full_name VARCHAR(100) NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Events table
CREATE TABLE events (
    event_id INT PRIMARY KEY AUTO_INCREMENT,
    event_name VARCHAR(150) NOT NULL,
    description TEXT,
    event_date DATE NOT NULL,
    event_time TIME NOT NULL,
    venue VARCHAR(200) NOT NULL,
    capacity INT NOT NULL,
    registered_count INT DEFAULT 0,
    category VARCHAR(50),
    status ENUM('upcoming', 'ongoing', 'completed', 'cancelled') DEFAULT 'upcoming',
    created_by INT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (created_by) REFERENCES admins(admin_id) ON DELETE SET NULL,
    CHECK (capacity > 0),
    CHECK (registered_count <= capacity)
);

-- Participants table
CREATE TABLE participants (
    participant_id INT PRIMARY KEY AUTO_INCREMENT,
    first_name VARCHAR(50) NOT NULL,
    last_name VARCHAR(50) NOT NULL,
    email VARCHAR(100) UNIQUE NOT NULL,
    phone VARCHAR(20),
    age INT,
    gender ENUM('male', 'female', 'other', 'prefer_not_to_say'),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    CHECK (age > 0 AND age < 150)
);

-- Registrations table (many-to-many relationship)
CREATE TABLE registrations (
    registration_id INT PRIMARY KEY AUTO_INCREMENT,
    event_id INT NOT NULL,
    participant_id INT NOT NULL,
    registration_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    status ENUM('registered', 'attended', 'cancelled') DEFAULT 'registered',
    payment_status ENUM('pending', 'completed', 'refunded') DEFAULT 'pending',
    FOREIGN KEY (event_id) REFERENCES events(event_id) ON DELETE CASCADE,
    FOREIGN KEY (participant_id) REFERENCES participants(participant_id) ON DELETE CASCADE,
    UNIQUE KEY unique_registration (event_id, participant_id)
);

-- Indexes for better query performance
CREATE INDEX idx_event_date ON events(event_date);
CREATE INDEX idx_event_status ON events(status);
CREATE INDEX idx_participant_email ON participants(email);
CREATE INDEX idx_registration_status ON registrations(status);

-- Insert sample admin user (password: admin123)
INSERT INTO admins (username, password, email, full_name) 
VALUES ('admin', '$2a$10$rKj8yH9Z8xYqLhZLV5F5g.vMQxK3J9YhR8J5J5J5J5J5J5J5J5J5J', 'admin@eventmanagement.com', 'System Administrator');

-- Insert sample events
INSERT INTO events (event_name, description, event_date, event_time, venue, capacity, category, created_by) VALUES
('Tech Conference 2025', 'Annual technology conference featuring industry leaders', '2025-03-15', '09:00:00', 'Convention Center Hall A', 500, 'Technology', 1),
('Music Festival', 'Live music performances from various artists', '2025-04-20', '18:00:00', 'City Park Amphitheater', 1000, 'Entertainment', 1),
('Business Workshop', 'Workshop on modern business strategies', '2025-02-10', '14:00:00', 'Business Hub Room 301', 50, 'Business', 1),
('Art Exhibition', 'Contemporary art showcase', '2025-05-05', '10:00:00', 'City Art Gallery', 200, 'Arts', 1);

-- Insert sample participants
INSERT INTO participants (first_name, last_name, email, phone, age, gender) VALUES
('John', 'Doe', 'john.doe@example.com', '555-0101', 28, 'male'),
('Jane', 'Smith', 'jane.smith@example.com', '555-0102', 32, 'female'),
('Alex', 'Johnson', 'alex.j@example.com', '555-0103', 25, 'other'),
('Maria', 'Garcia', 'maria.g@example.com', '555-0104', 30, 'female');

-- Insert sample registrations
INSERT INTO registrations (event_id, participant_id, status, payment_status) VALUES
(1, 1, 'registered', 'completed'),
(1, 2, 'registered', 'completed'),
(2, 3, 'registered', 'pending'),
(3, 1, 'registered', 'completed'),
(4, 4, 'registered', 'completed');

-- Update registered counts
UPDATE events e 
SET registered_count = (
    SELECT COUNT(*) 
    FROM registrations r 
    WHERE r.event_id = e.event_id AND r.status = 'registered'
);
