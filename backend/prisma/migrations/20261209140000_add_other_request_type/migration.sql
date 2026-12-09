ALTER TABLE `service_requests`
    MODIFY COLUMN `request_type` ENUM('RESIDENTIAL', 'BUSINESS', 'OTHER') NOT NULL;
