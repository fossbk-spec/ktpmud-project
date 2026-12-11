-- =============================================================================
-- V9: Add-on Services billed per Booking (Chốt hóa đơn & cộng bill dịch vụ)
-- =============================================================================

CREATE TABLE IF NOT EXISTS booking_services (
    booking_service_id BIGSERIAL PRIMARY KEY,
    booking_id         BIGINT NOT NULL REFERENCES bookings(booking_id) ON DELETE CASCADE,
    service_id         BIGINT NOT NULL REFERENCES venue_services(service_id) ON DELETE RESTRICT,
    service_name       VARCHAR(120) NOT NULL,
    unit               VARCHAR(40) NOT NULL DEFAULT 'lượt',
    unit_price         NUMERIC(12, 2) NOT NULL CHECK (unit_price >= 0),
    quantity           INTEGER NOT NULL CHECK (quantity > 0),
    total_price        NUMERIC(12, 2) NOT NULL CHECK (total_price >= 0),
    created_at         TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_booking_services_booking ON booking_services (booking_id);
