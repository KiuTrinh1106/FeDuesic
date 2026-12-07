-- Seed du lieu mock cho cac chuc nang Giai doan 1.
-- Nguon schema: D:\BeBctnProject\docs\backend_schema_reference.md (PostgreSQL).
-- Khong tao/sua roles, users; khong gan ID tu mock vao ID trong database.
-- Chay lai an toan: system_modules bo qua module_code da ton tai; partners va
-- partner_interactions chi them ban ghi chua co, khong ghi de du lieu hien huu.

BEGIN;

-- module_code co unique constraint trong schema tham chieu; khong ghi de cau hinh
-- da duoc nguoi dung thay doi.
INSERT INTO system_modules (module_code, module_name, is_enabled, config_json)
VALUES
    ('PARTNER_AGREEMENT', 'Quản lý đối tác và thỏa thuận', TRUE, '{"alert_days":[30,60,90]}'::jsonb),
    ('DOCUMENT_MGMT', 'Quản lý văn bản và điều hành', TRUE, '{}'::jsonb),
    ('PROJECT_FUNDING', 'Quản lý dự án quốc tế và nguồn vốn', TRUE, '{}'::jsonb),
    ('ADMIN_RBAC_AUDIT', 'Phân quyền, quản trị và nhật ký thao tác', TRUE, '{}'::jsonb),
    ('DASHBOARD_REPORT', 'Dashboard, tìm kiếm và báo cáo', TRUE, '{}'::jsonb)
ON CONFLICT (module_code) DO NOTHING;

-- Country trong mock la ten tieng Viet; country_code duoc chuan hoa sang ma
-- ISO 3166-1 alpha-2. ID tu mock chi de doi chieu noi bo, khong insert vao DB.
WITH mock_partners AS (
    SELECT *
    FROM jsonb_to_recordset($seed$
[
  {"mock_id":1,"partner_name":"Trường Đại học Texas tại El Paso (UTEP)","partner_type":"UNIVERSITY","country":"Hoa Kỳ","cooperation_area":"Chương trình tham quan, học tập trải nghiệm trong khuôn khổ hợp tác giữa hai trường."},
  {"mock_id":2,"partner_name":"UK Partnership","partner_type":"ORGANIZATION","country":"Anh Quốc","cooperation_area":"Thảo luận cơ hội hợp tác trong tương lai."},
  {"mock_id":3,"partner_name":"Đại học Palermo (University of Palermo)","partner_type":"UNIVERSITY","country":"Ý","cooperation_area":"Ký kết thỏa thuận giữa hai trường; trình bày chuyên đề học thuật cho giảng viên."},
  {"mock_id":4,"partner_name":"Đại học Huddersfield (University of Huddersfield)","partner_type":"UNIVERSITY","country":"Anh Quốc","cooperation_area":"Thảo luận cơ hội hợp tác trong tương lai."},
  {"mock_id":5,"partner_name":"Đại học Champasak (Champasak University)","partner_type":"UNIVERSITY","country":"Lào","cooperation_area":"Trao đổi hoạt động giảng dạy và học tập trong chương trình đào tạo thạc sĩ."},
  {"mock_id":6,"partner_name":"Đại học Côte d'Azur (Université Côte d'Azur)","partner_type":"UNIVERSITY","country":"Pháp","cooperation_area":"Hoạt động học thuật với giảng viên Nhà trường."},
  {"mock_id":7,"partner_name":"Đại học Kỹ thuật King Mongkut Bắc Bangkok (KMUTNB)","partner_type":"UNIVERSITY","country":"Thái Lan","cooperation_area":"Ký kết MOU và thảo luận cơ hội hợp tác."},
  {"mock_id":8,"partner_name":"Đại học Osnabrück (Osnabrück University)","partner_type":"UNIVERSITY","country":"Đức","cooperation_area":"Hoạt động học thuật với giảng viên Nhà trường."},
  {"mock_id":9,"partner_name":"Đại học Khoa học Ứng dụng Darmstadt (h_da)","partner_type":"UNIVERSITY","country":"Đức","cooperation_area":"Thảo luận dự án hợp tác; trao đổi giảng dạy trong khuôn khổ Erasmus."},
  {"mock_id":10,"partner_name":"GOEN Business Training","partner_type":"ORGANIZATION","country":"Nhật Bản","cooperation_area":"Thảo luận cơ hội hợp tác đào tạo doanh nghiệp."},
  {"mock_id":11,"partner_name":"Đại học Sains Malaysia (USM)","partner_type":"UNIVERSITY","country":"Malaysia","cooperation_area":"Giảng viên thỉnh giảng tham gia giảng dạy chương trình liên kết quốc tế."},
  {"mock_id":14,"partner_name":"Đại học Babeș-Bolyai (Babeș-Bolyai University)","partner_type":"UNIVERSITY","country":"Rumani","cooperation_area":"Trao đổi giảng viên, sinh viên và triển khai hoạt động trong khuôn khổ Erasmus+."},
  {"mock_id":15,"partner_name":"Học viện William Angliss (William Angliss Institute)","partner_type":"UNIVERSITY","country":"Úc","cooperation_area":"Tìm hiểu cơ hội hợp tác đào tạo du lịch – khách sạn."},
  {"mock_id":16,"partner_name":"Học viện TMC (TMC Academy)","partner_type":"UNIVERSITY","country":"Singapore","cooperation_area":"Thảo luận hợp tác đang triển khai; giảng dạy khóa Artificial Intelligence Essentials."},
  {"mock_id":17,"partner_name":"Đại học Trine (Trine University)","partner_type":"UNIVERSITY","country":"Hoa Kỳ","cooperation_area":"Thảo luận cơ hội hợp tác trong tương lai."},
  {"mock_id":18,"partner_name":"Tổ chức InUni Global","partner_type":"ORGANIZATION","country":"Hoa Kỳ","cooperation_area":"Thảo luận cơ hội hợp tác giáo dục quốc tế."},
  {"mock_id":19,"partner_name":"Hiệp hội ABE (Association of Business Executives)","partner_type":"ORGANIZATION","country":"Anh Quốc","cooperation_area":"Đào tạo ngắn hạn cho lãnh đạo doanh nghiệp và tích hợp chứng chỉ quốc tế vào chương trình đào tạo."},
  {"mock_id":20,"partner_name":"Đại học Công nghệ Iligan (MSU - Iligan Institute of Technology)","partner_type":"UNIVERSITY","country":"Philippines","cooperation_area":"Làm việc và trao đổi học thuật với Khoa Kinh tế."},
  {"mock_id":22,"partner_name":"Tổ chức khảo thí Edexcel - Tập đoàn Giáo dục Pearson","partner_type":"ORGANIZATION","country":"Anh Quốc","cooperation_area":"Kiểm định chất lượng chương trình BTEC-HND tại Trung tâm Đào tạo Quốc tế, ĐHKT."},
  {"mock_id":23,"partner_name":"Đại học City St George's, University of London","partner_type":"UNIVERSITY","country":"Anh Quốc","cooperation_area":"Ký kết thỏa thuận, triển khai chương trình liên kết và hoạt động học thuật."},
  {"mock_id":24,"partner_name":"Đại học Cardiff Metropolitan (Cardiff Metropolitan University)","partner_type":"UNIVERSITY","country":"Anh Quốc","cooperation_area":"Thảo luận cơ hội hợp tác trong đào tạo."},
  {"mock_id":25,"partner_name":"Đại học Nottingham Trent (Nottingham Trent University)","partner_type":"UNIVERSITY","country":"Anh Quốc","cooperation_area":"Thảo luận cơ hội hợp tác trong đào tạo."},
  {"mock_id":26,"partner_name":"Đại học Khoa học Ứng dụng Saxion (Saxion University of Applied Sciences)","partner_type":"UNIVERSITY","country":"Hà Lan","cooperation_area":"Thảo luận hợp tác nghiên cứu và đào tạo đang triển khai giữa hai đơn vị."},
  {"mock_id":27,"partner_name":"Đại học Tzu Chi (Tzu Chi University)","partner_type":"UNIVERSITY","country":"Đài Loan (Trung Quốc)","cooperation_area":"Thảo luận cơ hội hợp tác học thuật."},
  {"mock_id":28,"partner_name":"Đại học Lincoln (Lincoln University)","partner_type":"UNIVERSITY","country":"New Zealand","cooperation_area":"Thảo luận hợp tác đang triển khai giữa hai đơn vị."},
  {"mock_id":31,"partner_name":"Tập đoàn Ellacy Global Group","partner_type":"ENTERPRISE","country":"Hoa Kỳ","cooperation_area":"Thảo luận cơ hội hợp tác giáo dục."},
  {"mock_id":32,"partner_name":"Better Earth Ventures","partner_type":"ENTERPRISE","country":"Singapore","cooperation_area":"Ký kết thỏa thuận hợp tác với Nhà trường."},
  {"mock_id":59,"partner_name":"Xylem Capital","partner_type":"ENTERPRISE","country":"Việt Nam","cooperation_area":"Ký kết thỏa thuận hợp tác với Nhà trường."},
  {"mock_id":33,"partner_name":"Trường Kinh doanh Stockholm (Stockholm Business School - Stockholm University)","partner_type":"UNIVERSITY","country":"Thụy Điển","cooperation_area":"Hoạt động học thuật với giảng viên Nhà trường."},
  {"mock_id":35,"partner_name":"Đại học Ngoại ngữ Busan (Busan University of Foreign Studies - BUFS)","partner_type":"UNIVERSITY","country":"Hàn Quốc","cooperation_area":"Học tập, giao lưu văn hóa và trao đổi hợp tác."},
  {"mock_id":36,"partner_name":"Đại học Okayama (Okayama University)","partner_type":"UNIVERSITY","country":"Nhật Bản","cooperation_area":"Thảo luận cơ hội hợp tác trong tương lai."},
  {"mock_id":37,"partner_name":"Đại học Sahmyook (Sahmyook University)","partner_type":"UNIVERSITY","country":"Hàn Quốc","cooperation_area":"Khóa học ngắn hạn cùng sinh viên Nhà trường."},
  {"mock_id":40,"partner_name":"Đại học Nam Seoul (Namseoul University)","partner_type":"UNIVERSITY","country":"Hàn Quốc","cooperation_area":"Tham quan và tìm hiểu cơ hội hợp tác."},
  {"mock_id":42,"partner_name":"Đại học Nguyên Trí (Yuan Ze University)","partner_type":"UNIVERSITY","country":"Đài Loan (Trung Quốc)","cooperation_area":"Ký kết thỏa thuận hợp tác và trình bày chuyên đề học thuật."},
  {"mock_id":43,"partner_name":"Đại học Mae Fah Luang (Mae Fah Luang University)","partner_type":"UNIVERSITY","country":"Thái Lan","cooperation_area":"Thảo luận cơ hội hợp tác đào tạo và nghiên cứu."},
  {"mock_id":44,"partner_name":"Đại học Liège (University of Liège)","partner_type":"UNIVERSITY","country":"Bỉ","cooperation_area":"Nghiên cứu chung với giảng viên Nhà trường."},
  {"mock_id":45,"partner_name":"Đại học Akron (University of Akron)","partner_type":"UNIVERSITY","country":"Hoa Kỳ","cooperation_area":"Ký kết thỏa thuận hợp tác và hoạt động học thuật."},
  {"mock_id":46,"partner_name":"Đại học Ajou (Ajou University)","partner_type":"UNIVERSITY","country":"Hàn Quốc","cooperation_area":"Thảo luận trao đổi sinh viên và nghiên cứu."},
  {"mock_id":49,"partner_name":"Đại học New England (University of New England - UNE)","partner_type":"UNIVERSITY","country":"Úc","cooperation_area":"Thảo luận cơ hội hợp tác đào tạo."},
  {"mock_id":51,"partner_name":"Đại học Bang Surigao del Norte (Surigao del Norte State University)","partner_type":"UNIVERSITY","country":"Philippines","cooperation_area":"Tham quan trường và thảo luận cơ hội hợp tác."},
  {"mock_id":52,"partner_name":"Hiệp hội Kế toán Công chứng Anh Quốc (ACCA)","partner_type":"ORGANIZATION","country":"Anh Quốc","cooperation_area":"Chia sẻ kinh nghiệm đào tạo chương trình tích hợp."},
  {"mock_id":53,"partner_name":"Đại học Công nghệ Atlantic (Atlantic Technological University - ATU)","partner_type":"UNIVERSITY","country":"Ireland","cooperation_area":"Thảo luận cơ hội hợp tác đào tạo."},
  {"mock_id":54,"partner_name":"Đại học Hull (University of Hull)","partner_type":"UNIVERSITY","country":"Anh Quốc","cooperation_area":"Trao đổi cơ hội chuyển tiếp và học bổng cho sinh viên."},
  {"mock_id":56,"partner_name":"Đại học St. La Salle (University of St. La Salle)","partner_type":"UNIVERSITY","country":"Philippines","cooperation_area":"Thảo luận cơ hội hợp tác."},
  {"mock_id":57,"partner_name":"Đại học Quản lý Singapore (Singapore Management University - SMU)","partner_type":"UNIVERSITY","country":"Singapore","cooperation_area":"Ký kết thỏa thuận hợp tác đào tạo sau đại học và lớp học trải nghiệm cho sinh viên."}
]
    $seed$::jsonb) AS p(
        mock_id integer,
        partner_name text,
        partner_type text,
        country text,
        cooperation_area text
    )
),
mapped_partners AS (
    SELECT
        mock_id,
        partner_name,
        partner_type,
        CASE country
            WHEN 'Hoa Kỳ' THEN 'US'
            WHEN 'Anh Quốc' THEN 'GB'
            WHEN 'Ý' THEN 'IT'
            WHEN 'Lào' THEN 'LA'
            WHEN 'Pháp' THEN 'FR'
            WHEN 'Thái Lan' THEN 'TH'
            WHEN 'Đức' THEN 'DE'
            WHEN 'Nhật Bản' THEN 'JP'
            WHEN 'Malaysia' THEN 'MY'
            WHEN 'Rumani' THEN 'RO'
            WHEN 'Úc' THEN 'AU'
            WHEN 'Singapore' THEN 'SG'
            WHEN 'Philippines' THEN 'PH'
            WHEN 'Đài Loan (Trung Quốc)' THEN 'TW'
            WHEN 'New Zealand' THEN 'NZ'
            WHEN 'Việt Nam' THEN 'VN'
            WHEN 'Thụy Điển' THEN 'SE'
            WHEN 'Hàn Quốc' THEN 'KR'
            WHEN 'Hà Lan' THEN 'NL'
            WHEN 'Bỉ' THEN 'BE'
            WHEN 'Ireland' THEN 'IE'
        END AS country_code,
        cooperation_area
    FROM mock_partners
)
INSERT INTO partners (
    partner_name,
    partner_type,
    country_code,
    cooperation_area,
    status,
    is_deleted
)
SELECT
    seed.partner_name,
    seed.partner_type,
    seed.country_code,
    seed.cooperation_area,
    'ACTIVE',
    FALSE
FROM mapped_partners AS seed
WHERE NOT EXISTS (
    SELECT 1
    FROM partners AS existing
    WHERE existing.partner_name = seed.partner_name
);

-- Hai mock interaction dung mock partner IDs 1 va 3; resolve sang partner bang
-- ten nguon thay vi gia dinh ID trong DB. document_id=4 duoc de NULL vi file mock
-- chua co trong storage that; created_by cung de NULL, khong gan user ID doan.
INSERT INTO partner_interactions (
    partner_id,
    meeting_date,
    location,
    chairperson,
    attendees,
    summary_content,
    document_id,
    created_by,
    is_deleted
)
SELECT
    resolved_partner.id,
    seed.meeting_date,
    seed.location,
    seed.chairperson,
    seed.attendees,
    seed.summary_content,
    NULL,
    NULL,
    FALSE
FROM (
    VALUES
        (
            'Trường Đại học Texas tại El Paso (UTEP)'::text,
            DATE '2025-09-10',
            'Đà Nẵng'::text,
            'Nguyễn Minh Anh'::text,
            'Yuki Tanaka; Nguyễn Minh Anh'::text,
            'Thống nhất kế hoạch trao đổi nghiên cứu trong năm học.'::text
        ),
        (
            'Đại học Palermo (University of Palermo)'::text,
            DATE '2025-06-18',
            'Trực tuyến'::text,
            'Trần Quốc Bảo'::text,
            'Kim Min-seo; Trần Quốc Bảo'::text,
            'Trao đổi đề xuất tổ chức hội thảo công nghệ chung.'::text
        )
) AS seed(partner_name, meeting_date, location, chairperson, attendees, summary_content)
JOIN LATERAL (
    SELECT p.id
    FROM partners AS p
    WHERE p.partner_name = seed.partner_name
      AND p.is_deleted = FALSE
    ORDER BY p.id
    LIMIT 1
) AS resolved_partner ON TRUE
WHERE NOT EXISTS (
    SELECT 1
    FROM partner_interactions AS existing
    WHERE existing.partner_id = resolved_partner.id
      AND existing.meeting_date = seed.meeting_date
      AND existing.summary_content = seed.summary_content
);

COMMIT;

-- Kiem tra tong so ban ghi sau khi chay (bao gom ca du lieu co san).
SELECT 'partners' AS table_name, COUNT(*) AS total_rows FROM partners
UNION ALL
SELECT 'partner_interactions', COUNT(*) FROM partner_interactions
UNION ALL
SELECT 'system_modules', COUNT(*) FROM system_modules;
