-- =====================================================================
-- SCRIPT TẠO CSDL HỆ THỐNG QUẢN LÝ ĐỐI TÁC VÀ DỰ ÁN QUỐC TẾ (MYSQL 8+)
-- Nguồn: Đặc tả CSDL Bảng 2.8 - 2.24 (Phòng KH&HTQT - Trường ĐHKT, ĐHĐN)
-- =====================================================================

DROP DATABASE IF EXISTS khhtqt_management;
CREATE DATABASE khhtqt_management
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE khhtqt_management;

SET NAMES utf8mb4;
SET FOREIGN_KEY_CHECKS = 0;

-- ---------------------------------------------------------------------
-- 1. Bảng roles (Bảng 2.8)
-- ---------------------------------------------------------------------
CREATE TABLE roles (
    id INT NOT NULL AUTO_INCREMENT,
    code VARCHAR(30) NOT NULL,
    name VARCHAR(100) NOT NULL,
    description VARCHAR(255) NULL,
    PRIMARY KEY (id),
    CONSTRAINT uq_roles_code UNIQUE (code)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ---------------------------------------------------------------------
-- 2. Bảng users (Bảng 2.9)
-- ---------------------------------------------------------------------
CREATE TABLE users (
    id INT NOT NULL AUTO_INCREMENT,
    role_id INT NOT NULL,
    username VARCHAR(50) NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    full_name VARCHAR(100) NOT NULL,
    email VARCHAR(100) NULL,
    is_active BOOLEAN NOT NULL DEFAULT TRUE,
    created_at DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
    updated_at DATETIME(6) NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6),
    PRIMARY KEY (id),
    CONSTRAINT uq_users_username UNIQUE (username),
    CONSTRAINT uq_users_email UNIQUE (email),
    CONSTRAINT fk_users_role FOREIGN KEY (role_id) REFERENCES roles (id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ---------------------------------------------------------------------
-- 3. Bảng system_modules (Bảng 2.10)
-- ---------------------------------------------------------------------
CREATE TABLE system_modules (
    id INT NOT NULL AUTO_INCREMENT,
    module_code VARCHAR(50) NOT NULL,
    module_name VARCHAR(100) NOT NULL,
    is_enabled BOOLEAN NOT NULL DEFAULT TRUE,
    config_json JSON NULL,
    updated_by INT NULL,
    updated_at DATETIME(6) NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6),
    PRIMARY KEY (id),
    CONSTRAINT uq_system_modules_code UNIQUE (module_code),
    CONSTRAINT fk_system_modules_updated_by FOREIGN KEY (updated_by) REFERENCES users (id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ---------------------------------------------------------------------
-- 4. Bảng audit_logs (Bảng 2.11)
-- ---------------------------------------------------------------------
CREATE TABLE audit_logs (
    id BIGINT NOT NULL AUTO_INCREMENT,
    user_id INT NULL,
    action_type VARCHAR(50) NOT NULL,
    target_entity VARCHAR(50) NOT NULL,
    target_id INT NULL,
    old_value JSON NULL,
    new_value JSON NULL,
    ip_address VARCHAR(45) NULL,
    created_at DATETIME(6) NULL DEFAULT CURRENT_TIMESTAMP(6),
    PRIMARY KEY (id),
    KEY idx_audit_logs_user_id (user_id),
    KEY idx_audit_logs_target (target_entity, target_id),
    KEY idx_audit_logs_created_at (created_at),
    CONSTRAINT fk_audit_logs_user FOREIGN KEY (user_id) REFERENCES users (id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ---------------------------------------------------------------------
-- 5. Bảng documents (Bảng 2.12)
-- ---------------------------------------------------------------------
CREATE TABLE documents (
    id INT NOT NULL AUTO_INCREMENT,
    doc_type VARCHAR(30) NOT NULL,
    reference_number VARCHAR(100) NULL,
    document_date DATE NULL,
    signer_name VARCHAR(100) NULL,
    content_summary TEXT NULL,
    file_name VARCHAR(255) NOT NULL,
    file_url VARCHAR(500) NOT NULL,
    file_size BIGINT NULL,
    status VARCHAR(20) NOT NULL DEFAULT 'ACTIVE',
    uploaded_by INT NULL,
    is_deleted BOOLEAN NOT NULL DEFAULT FALSE,
    deleted_at DATETIME(6) NULL,
    created_at DATETIME(6) NULL DEFAULT CURRENT_TIMESTAMP(6),
    updated_at DATETIME(6) NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6),
    PRIMARY KEY (id),
    CONSTRAINT uq_documents_reference_number UNIQUE (reference_number),
    KEY idx_documents_is_deleted (is_deleted),
    CONSTRAINT fk_documents_uploaded_by FOREIGN KEY (uploaded_by) REFERENCES users (id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ---------------------------------------------------------------------
-- 6. Bảng partners (Bảng 2.13)
-- ---------------------------------------------------------------------
CREATE TABLE partners (
    id INT NOT NULL AUTO_INCREMENT,
    partner_name VARCHAR(255) NOT NULL,
    partner_type VARCHAR(50) NULL,
    country_code VARCHAR(10) NOT NULL,
    address TEXT NULL,
    website VARCHAR(255) NULL,
    contact_person VARCHAR(255) NULL,
    contact_email VARCHAR(100) NULL,
    cooperation_area TEXT NULL,
    status VARCHAR(20) NOT NULL DEFAULT 'ACTIVE',
    in_charge_user_id INT NULL,
    is_deleted BOOLEAN NOT NULL DEFAULT FALSE,
    deleted_at DATETIME(6) NULL,
    created_at DATETIME(6) NULL DEFAULT CURRENT_TIMESTAMP(6),
    updated_at DATETIME(6) NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6),
    PRIMARY KEY (id),
    KEY idx_partners_partner_name (partner_name),
    KEY idx_partners_country_code (country_code),
    KEY idx_partners_is_deleted (is_deleted),
    KEY idx_partners_in_charge (in_charge_user_id),
    CONSTRAINT fk_partners_in_charge FOREIGN KEY (in_charge_user_id) REFERENCES users (id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ---------------------------------------------------------------------
-- 7. Bảng partner_interactions (Bảng 2.14)
-- ---------------------------------------------------------------------
CREATE TABLE partner_interactions (
    id INT NOT NULL AUTO_INCREMENT,
    partner_id INT NOT NULL,
    meeting_date DATE NOT NULL,
    location VARCHAR(255) NULL,
    chairperson VARCHAR(100) NULL,
    attendees TEXT NULL,
    summary_content TEXT NOT NULL,
    document_id INT NULL,
    created_by INT NULL,
    is_deleted BOOLEAN NOT NULL DEFAULT FALSE,
    deleted_at DATETIME(6) NULL,
    created_at DATETIME(6) NULL DEFAULT CURRENT_TIMESTAMP(6),
    PRIMARY KEY (id),
    KEY idx_interactions_partner_date (partner_id, meeting_date),
    KEY idx_interactions_is_deleted (is_deleted),
    CONSTRAINT fk_interactions_partner FOREIGN KEY (partner_id) REFERENCES partners (id),
    CONSTRAINT fk_interactions_document FOREIGN KEY (document_id) REFERENCES documents (id),
    CONSTRAINT fk_interactions_created_by FOREIGN KEY (created_by) REFERENCES users (id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ---------------------------------------------------------------------
-- 8. Bảng delegations (Bảng 2.15)
-- ---------------------------------------------------------------------
CREATE TABLE delegations (
    id INT NOT NULL AUTO_INCREMENT,
    delegation_name VARCHAR(255) NOT NULL,
    delegation_type VARCHAR(50) NOT NULL,
    start_date DATE NOT NULL,
    end_date DATE NULL,
    purpose TEXT NULL,
    outgoing_document_id INT NULL,
    external_reference VARCHAR(255) NULL,
    created_by INT NULL,
    is_deleted BOOLEAN NOT NULL DEFAULT FALSE,
    deleted_at DATETIME(6) NULL,
    created_at DATETIME(6) NULL DEFAULT CURRENT_TIMESTAMP(6),
    updated_at DATETIME(6) NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6),
    PRIMARY KEY (id),
    KEY idx_delegations_dates (start_date, end_date),
    KEY idx_delegations_is_deleted (is_deleted),
    CONSTRAINT chk_delegations_date_range CHECK (end_date IS NULL OR end_date >= start_date),
    CONSTRAINT fk_delegations_outgoing_doc FOREIGN KEY (outgoing_document_id) REFERENCES documents (id),
    CONSTRAINT fk_delegations_created_by FOREIGN KEY (created_by) REFERENCES users (id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ---------------------------------------------------------------------
-- 9. Bảng delegation_partners (Bảng 2.16)
-- ---------------------------------------------------------------------
CREATE TABLE delegation_partners (
    delegation_id INT NOT NULL,
    partner_id INT NOT NULL,
    PRIMARY KEY (delegation_id, partner_id),
    CONSTRAINT fk_del_partners_delegation FOREIGN KEY (delegation_id) REFERENCES delegations (id),
    CONSTRAINT fk_del_partners_partner FOREIGN KEY (partner_id) REFERENCES partners (id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ---------------------------------------------------------------------
-- 10. Bảng delegation_members (Bảng 2.17)
-- ---------------------------------------------------------------------
CREATE TABLE delegation_members (
    id INT NOT NULL AUTO_INCREMENT,
    delegation_id INT NOT NULL,
    ordinal_number INT NULL,
    full_name VARCHAR(255) NOT NULL,
    dob_encrypted VARCHAR(255) NULL,
    gender VARCHAR(20) NULL,
    nationality_code VARCHAR(10) NULL,
    passport_encrypted VARCHAR(255) NULL,
    passport_hash VARCHAR(64) NULL,
    position VARCHAR(255) NULL,
    organization VARCHAR(255) NULL,
    is_representative BOOLEAN NULL DEFAULT FALSE,
    created_at DATETIME(6) NULL DEFAULT CURRENT_TIMESTAMP(6),
    PRIMARY KEY (id),
    CONSTRAINT uq_delegation_member_passport UNIQUE (delegation_id, passport_hash),
    CONSTRAINT fk_del_members_delegation FOREIGN KEY (delegation_id) REFERENCES delegations (id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ---------------------------------------------------------------------
-- 11. Bảng agreements (Bảng 2.18)
-- ---------------------------------------------------------------------
CREATE TABLE agreements (
    id INT NOT NULL AUTO_INCREMENT,
    agreement_type VARCHAR(20) NOT NULL,
    reference_number VARCHAR(100) NOT NULL,
    signing_date DATE NULL,
    effective_date DATE NOT NULL,
    expiration_date DATE NOT NULL,
    signatory_name VARCHAR(100) NULL,
    status VARCHAR(20) NOT NULL,
    document_id INT NULL,
    in_charge_user_id INT NULL,
    is_deleted BOOLEAN NOT NULL DEFAULT FALSE,
    deleted_at DATETIME(6) NULL,
    created_at DATETIME(6) NULL DEFAULT CURRENT_TIMESTAMP(6),
    updated_at DATETIME(6) NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6),
    PRIMARY KEY (id),
    KEY idx_agreements_ref_number (reference_number),
    KEY idx_agreements_expiration_deleted (expiration_date, is_deleted),
    KEY idx_agreements_is_deleted (is_deleted),
    CONSTRAINT chk_agreements_exp_after_eff CHECK (expiration_date > effective_date),
    CONSTRAINT fk_agreements_document FOREIGN KEY (document_id) REFERENCES documents (id),
    CONSTRAINT fk_agreements_in_charge FOREIGN KEY (in_charge_user_id) REFERENCES users (id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ---------------------------------------------------------------------
-- 12. Bảng agreement_partners (Bảng 2.19)
-- ---------------------------------------------------------------------
CREATE TABLE agreement_partners (
    agreement_id INT NOT NULL,
    partner_id INT NOT NULL,
    PRIMARY KEY (agreement_id, partner_id),
    CONSTRAINT fk_agr_partners_agreement FOREIGN KEY (agreement_id) REFERENCES agreements (id),
    CONSTRAINT fk_agr_partners_partner FOREIGN KEY (partner_id) REFERENCES partners (id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ---------------------------------------------------------------------
-- 13. Bảng agreement_workflows (Bảng 2.20)
-- ---------------------------------------------------------------------
CREATE TABLE agreement_workflows (
    id INT NOT NULL AUTO_INCREMENT,
    agreement_id INT NOT NULL,
    stage_name VARCHAR(100) NOT NULL,
    status VARCHAR(50) NOT NULL,
    note TEXT NULL,
    updated_by INT NULL,
    updated_at DATETIME(6) NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6),
    PRIMARY KEY (id),
    KEY idx_agr_workflows_agreement (agreement_id),
    CONSTRAINT fk_agr_workflows_agreement FOREIGN KEY (agreement_id) REFERENCES agreements (id),
    CONSTRAINT fk_agr_workflows_updated_by FOREIGN KEY (updated_by) REFERENCES users (id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ---------------------------------------------------------------------
-- 14. Bảng projects (Bảng 2.21)
-- ---------------------------------------------------------------------
CREATE TABLE projects (
    id INT NOT NULL AUTO_INCREMENT,
    project_code VARCHAR(50) NOT NULL,
    project_name VARCHAR(255) NOT NULL,
    sponsor VARCHAR(255) NOT NULL,
    managing_unit VARCHAR(255) NOT NULL,
    project_leader_user_id INT NULL,
    total_budget DECIMAL(15,2) NULL,
    counterpart_fund DECIMAL(15,2) NULL,
    currency VARCHAR(10) NULL DEFAULT 'VND',
    start_date DATE NULL,
    end_date DATE NULL,
    status VARCHAR(20) NOT NULL,
    is_deleted BOOLEAN NOT NULL DEFAULT FALSE,
    deleted_at DATETIME(6) NULL,
    created_at DATETIME(6) NULL DEFAULT CURRENT_TIMESTAMP(6),
    updated_at DATETIME(6) NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6),
    PRIMARY KEY (id),
    CONSTRAINT uq_projects_code UNIQUE (project_code),
    KEY idx_projects_status_deleted (status, is_deleted),
    CONSTRAINT fk_projects_leader FOREIGN KEY (project_leader_user_id) REFERENCES users (id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ---------------------------------------------------------------------
-- 15. Bảng project_partners (Bảng 2.22)
-- ---------------------------------------------------------------------
CREATE TABLE project_partners (
    project_id INT NOT NULL,
    partner_id INT NOT NULL,
    role_in_project VARCHAR(100) NULL,
    PRIMARY KEY (project_id, partner_id),
    CONSTRAINT fk_proj_partners_project FOREIGN KEY (project_id) REFERENCES projects (id),
    CONSTRAINT fk_proj_partners_partner FOREIGN KEY (partner_id) REFERENCES partners (id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ---------------------------------------------------------------------
-- 16. Bảng project_fundings (Bảng 2.23)
-- ---------------------------------------------------------------------
CREATE TABLE project_fundings (
    id INT NOT NULL AUTO_INCREMENT,
    project_id INT NOT NULL,
    phase_number INT NOT NULL,
    phase_name VARCHAR(100) NOT NULL,
    allocation_pct DECIMAL(5,2) NULL,
    expected_amount DECIMAL(15,2) NULL,
    actual_amount DECIMAL(15,2) NULL,
    status VARCHAR(50) NULL,
    disbursement_date DATE NULL,
    PRIMARY KEY (id),
    KEY idx_proj_fundings_project (project_id),
    CONSTRAINT fk_proj_fundings_project FOREIGN KEY (project_id) REFERENCES projects (id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ---------------------------------------------------------------------
-- 17. Bảng project_deliverables (Bảng 2.24)
-- ---------------------------------------------------------------------
CREATE TABLE project_deliverables (
    id INT NOT NULL AUTO_INCREMENT,
    project_id INT NOT NULL,
    deliverable_type VARCHAR(50) NOT NULL,
    name VARCHAR(255) NOT NULL,
    deadline DATE NOT NULL,
    submission_date DATE NULL,
    status VARCHAR(50) NULL,
    document_id INT NULL,
    PRIMARY KEY (id),
    KEY idx_proj_deliverables_project (project_id),
    CONSTRAINT fk_proj_deliverables_project FOREIGN KEY (project_id) REFERENCES projects (id),
    CONSTRAINT fk_proj_deliverables_document FOREIGN KEY (document_id) REFERENCES documents (id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

SET FOREIGN_KEY_CHECKS = 1;

-- =====================================================================
-- TRIGGER BẢO ĐẢM RÀNG BUỘC TƯƠNG ĐƯƠNG PARTIAL UNIQUE INDEX (IS_DELETED = FALSE)
-- =====================================================================
DELIMITER $$

-- 1. Không trùng partner_name giữa các bản ghi partners chưa xóa mềm
CREATE TRIGGER trg_partners_bi_unique_active
BEFORE INSERT ON partners
FOR EACH ROW
BEGIN
    IF NEW.is_deleted = FALSE THEN
        IF EXISTS (
            SELECT 1 FROM partners
            WHERE partner_name = NEW.partner_name
              AND is_deleted = FALSE
        ) THEN
            SIGNAL SQLSTATE '45000'
            SET MESSAGE_TEXT = 'Tên tổ chức đối tác đã tồn tại trong danh sách đang hoạt động';
        END IF;
    END IF;
END$$

CREATE TRIGGER trg_partners_bu_unique_active
BEFORE UPDATE ON partners
FOR EACH ROW
BEGIN
    IF NEW.is_deleted = FALSE THEN
        IF EXISTS (
            SELECT 1 FROM partners
            WHERE partner_name = NEW.partner_name
              AND is_deleted = FALSE
              AND id <> NEW.id
        ) THEN
            SIGNAL SQLSTATE '45000'
            SET MESSAGE_TEXT = 'Tên tổ chức đối tác đã tồn tại trong danh sách đang hoạt động';
        END IF;
    END IF;
END$$

-- 2. Không trùng reference_number giữa các bản ghi agreements chưa xóa mềm
CREATE TRIGGER trg_agreements_bi_unique_active
BEFORE INSERT ON agreements
FOR EACH ROW
BEGIN
    IF NEW.is_deleted = FALSE THEN
        IF EXISTS (
            SELECT 1 FROM agreements
            WHERE reference_number = NEW.reference_number
              AND is_deleted = FALSE
        ) THEN
            SIGNAL SQLSTATE '45000'
            SET MESSAGE_TEXT = 'Số hiệu thỏa thuận đã tồn tại trong danh sách đang hoạt động';
        END IF;
    END IF;
END$$

CREATE TRIGGER trg_agreements_bu_unique_active
BEFORE UPDATE ON agreements
FOR EACH ROW
BEGIN
    IF NEW.is_deleted = FALSE THEN
        IF EXISTS (
            SELECT 1 FROM agreements
            WHERE reference_number = NEW.reference_number
              AND is_deleted = FALSE
              AND id <> NEW.id
        ) THEN
            SIGNAL SQLSTATE '45000'
            SET MESSAGE_TEXT = 'Số hiệu thỏa thuận đã tồn tại trong danh sách đang hoạt động';
        END IF;
    END IF;
END$$

DELIMITER ;

-- =====================================================================
-- DỮ LIỆU KHỞI TẠO MẪU (VAI TRÒ & CẤU HÌNH NGƯỠNG CẢNH BÁO 30/60/90)
-- =====================================================================
INSERT INTO roles (code, name, description) VALUES
('ADMIN', 'Quản trị hệ thống', 'Cấu hình hệ thống, quản lý người dùng, bật tắt phân hệ, xem audit logs'),
('SPECIALIST', 'Chuyên viên', 'Quản lý đối tác, thỏa thuận, công văn đi, dự án quốc tế, xuất báo cáo'),
('VIEWER', 'Lãnh đạo / Đơn vị / Khoa', 'Chỉ xem hồ sơ, dashboard và báo cáo (Giai đoạn 2, ẩn dữ liệu nhạy cảm đoàn khách)');

INSERT INTO system_modules (module_code, module_name, is_enabled, config_json) VALUES
('PARTNER_AGREEMENT', 'Quản lý đối tác và thỏa thuận', TRUE, JSON_OBJECT('alert_days', JSON_ARRAY(30, 60, 90))),
('DOCUMENT_MGMT', 'Quản lý văn bản và điều hành', TRUE, JSON_OBJECT()),
('PROJECT_FUNDING', 'Quản lý dự án quốc tế và nguồn vốn', TRUE, JSON_OBJECT()),
('ADMIN_RBAC_AUDIT', 'Phân quyền, quản trị và nhật ký thao tác', TRUE, JSON_OBJECT()),
('DASHBOARD_REPORT', 'Dashboard, tìm kiếm và báo cáo', TRUE, JSON_OBJECT());