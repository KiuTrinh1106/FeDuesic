import {
  AlignmentType,
  BorderStyle,
  Document,
  Packer,
  Paragraph,
  Table,
  TableCell,
  TableRow,
  TextRun,
  WidthType,
} from 'docx';
import countryName from '../../utils/countryName';

const genderName = (gender) => ({ MALE: 'Nam', FEMALE: 'Nữ', OTHER: 'Khác' }[gender] || gender || '');

const formatVietnameseDate = (value) => {
  if (!value) return '';
  const date = new Date(`${value.slice(0, 10)}T00:00:00`);
  if (Number.isNaN(date.getTime())) return value;
  return `Đà Nẵng, ngày ${date.getDate()} tháng ${date.getMonth() + 1} năm ${date.getFullYear()}`;
};

const formatVisitDate = (delegation) => {
  const start = new Date(`${(delegation.startDate || delegation.start_date || '').slice(0, 10)}T00:00:00`);
  const end = new Date(`${(delegation.endDate || delegation.end_date || '').slice(0, 10)}T00:00:00`);
  if (Number.isNaN(start.getTime())) return '';
  const startText = `${start.getDate()}/${start.getMonth() + 1}/${start.getFullYear()}`;
  if (Number.isNaN(end.getTime()) || end.getTime() === start.getTime()) return `ngày ${startText}`;
  return `từ ngày ${startText} đến ngày ${end.getDate()}/${end.getMonth() + 1}/${end.getFullYear()}`;
};

const formatBirthDate = (value) => {
  if (!value) return '';
  const raw = String(value).slice(0, 10);
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(raw);
  return match ? `${match[3]}/${match[2]}/${match[1]}` : raw;
};

export function validateDelegationReport(delegations) {
  const errors = [];
  delegations.forEach((delegation) => {
    const name = delegation.delegationName || delegation.delegation_name || 'Đoàn chưa có tên';
    if (!delegation.members?.length) {
      errors.push(`${name}: chưa có thành viên`);
      return;
    }
    delegation.members.forEach((member, index) => {
      const memberName = member.fullName || member.full_name || `Thành viên ${index + 1}`;
      const required = [
        [member.fullName || member.full_name, 'họ tên'],
        [member.dateOfBirth || member.date_of_birth || member.dob, 'ngày sinh'],
        [member.gender, 'giới tính'],
        [member.nationalityCode || member.nationality_code || member.nationality, 'quốc tịch'],
        [member.passportNumber || member.passport_number, 'số hộ chiếu'],
        [member.position, 'chức vụ'],
        [member.organization, 'đơn vị'],
      ].filter(([value]) => !String(value || '').trim()).map(([, field]) => field);
      if (required.length) errors.push(`${name} - ${memberName}: thiếu ${required.join(', ')}`);
    });
  });
  return errors;
}

const noBorder = { top: { style: BorderStyle.NONE, size: 0 }, bottom: { style: BorderStyle.NONE, size: 0 }, left: { style: BorderStyle.NONE, size: 0 }, right: { style: BorderStyle.NONE, size: 0 } };
const thinBorder = { style: BorderStyle.SINGLE, size: 4, color: '000000' };
const tableBorders = { top: thinBorder, bottom: thinBorder, left: thinBorder, right: thinBorder, insideHorizontal: thinBorder, insideVertical: thinBorder };
const bodyFontSize = 26; // 13 pt, matching the supplied official template.

function textCell(text, options = {}) {
  return new TableCell({
    borders: tableBorders,
    width: options.width ? { size: options.width, type: WidthType.PERCENTAGE } : undefined,
    verticalAlign: options.verticalAlign,
    children: [new Paragraph({
      alignment: options.alignment || AlignmentType.LEFT,
      spacing: { before: 0, after: 0 },
      children: [new TextRun({ text: String(text ?? ''), size: bodyFontSize, font: 'Times New Roman', bold: options.bold })],
    })],
  });
}

function reportRun(text, options = {}) {
  return new TextRun({ text, size: bodyFontSize, font: 'Times New Roman', ...options });
}

function reportParagraph(text, options = {}) {
  return new Paragraph({
    alignment: options.alignment,
    indent: options.indent,
    spacing: options.spacing || { line: 360 },
    children: [reportRun(text, { bold: options.bold, italics: options.italics })],
  });
}

export async function createDelegationReport({ delegations, referenceNumber, documentDate }) {
  const errors = validateDelegationReport(delegations);
  if (!delegations.length) throw new Error('Chọn ít nhất một đoàn khách.');
  if (errors.length) throw new Error(errors.join('\n'));

  const members = delegations.flatMap((delegation) => (delegation.members || []).map((member, index) => ({ member, index })));
  const headerRows = [
    new TableRow({ children: ['STT', 'Họ và tên', 'Ngày sinh', 'Giới tính', 'Quốc tịch', 'Số hộ chiếu', 'Chức vụ/Đơn vị'].map((heading) => textCell(heading, { alignment: AlignmentType.CENTER, bold: true })) }),
  ];
  members.forEach(({ member }, index) => {
    const nationality = member.nationalityCode || member.nationality_code || member.nationality || '';
    const positionAndOrganization = [member.position, member.organization].filter(Boolean).join(' / ');
    headerRows.push(new TableRow({ children: [
      textCell(index + 1, { alignment: AlignmentType.CENTER }),
      textCell(member.fullName || member.full_name || ''),
      textCell(formatBirthDate(member.dateOfBirth || member.date_of_birth || member.dob || ''), { alignment: AlignmentType.CENTER }),
      textCell(genderName(member.gender), { alignment: AlignmentType.CENTER }),
      textCell(nationality ? countryName(nationality) : '', { alignment: AlignmentType.CENTER }),
      textCell(member.passportNumber || member.passport_number || ''),
      textCell(positionAndOrganization),
    ] }));
  });

  const workSections = delegations.flatMap((delegation, index) => {
    const name = delegation.delegationName || delegation.delegation_name || '';
    const purpose = delegation.purpose || '—';
    return [
      new Paragraph({
        spacing: { before: 120, after: 0, line: 360 },
        children: [reportRun(`Thời gian và địa điểm làm việc ${delegations.length > 1 ? `(đoàn ${index + 1}: ${name})` : ''}:`, { bold: true }),
          reportRun(` ${formatVisitDate(delegation)} tại Trường Đại học Kinh tế – Đại học Đà Nẵng`)],
      }),
      new Paragraph({
        alignment: AlignmentType.JUSTIFIED,
        indent: { firstLine: 567 },
        spacing: { after: 0, line: 360 },
        children: [reportRun('Nội dung làm việc:', { bold: true }), reportRun(` ${purpose}`)],
      }),
    ];
  });

  const doc = new Document({
    sections: [{
      properties: { page: { size: { width: 11906, height: 16838 }, margin: { top: 964, right: 1134, bottom: 1020, left: 1417 } } },
      children: [
        new Table({
          borders: noBorder,
          width: { size: 100, type: WidthType.PERCENTAGE },
          columnWidths: [4900, 7006],
          rows: [new TableRow({ children: [
            new TableCell({ borders: noBorder, width: { size: 4900, type: WidthType.DXA }, children: [
              new Paragraph({ alignment: AlignmentType.CENTER, spacing: { line: 360 }, children: [reportRun('ĐẠI HỌC ĐÀ NẴNG')] }),
              new Paragraph({ alignment: AlignmentType.CENTER, spacing: { line: 360 }, children: [reportRun('TRƯỜNG ĐẠI HỌC KINH TẾ', { bold: true })] }),
              new Paragraph({ spacing: { before: 160, line: 360 }, children: [reportRun(`Số: ${String(referenceNumber || '').trim()}`)] }),
              new Paragraph({ spacing: { line: 360 }, children: [reportRun('V/v thông báo đoàn khách nước ngoài đến làm việc')] }),
            ] }),
            new TableCell({ borders: noBorder, width: { size: 7006, type: WidthType.DXA }, children: [
              new Paragraph({ alignment: AlignmentType.CENTER, spacing: { line: 360 }, children: [reportRun('CỘNG HÒA XÃ HỘI CHỦ NGHĨA VIỆT NAM', { bold: true })] }),
              new Paragraph({ alignment: AlignmentType.CENTER, spacing: { line: 360 }, children: [reportRun('Độc lập – Tự do – Hạnh phúc', { bold: true })] }),
              new Paragraph({ alignment: AlignmentType.CENTER, spacing: { before: 160, line: 360 }, children: [reportRun(documentDate ? formatVietnameseDate(documentDate) : 'Đà Nẵng, ngày .... tháng .... năm ......')] }),
            ] }),
          ] })],
        }),
        reportParagraph('Kính gửi:', { bold: true, indent: { left: 680 }, spacing: { before: 160, after: 40, line: 360 } }),
        ...[
          'Phòng Quản lý Xuất Nhập cảnh – Công an thành phố Đà Nẵng;',
          'Phòng An ninh Chính trị nội bộ – Công an thành phố Đà Nẵng;',
          'Sở Ngoại vụ thành phố Đà Nẵng.',
        ].map((line) => reportParagraph(line, { indent: { left: 680 }, spacing: { after: 0, line: 360 } })),
        reportParagraph('Thực hiện Luật số 47/2014/QH13 ngày 16/6/2014 của Quốc hội Khóa XIII về nhập cảnh, xuất cảnh, quá cảnh, cư trú của người nước ngoài tại Việt Nam, Trường Đại học Kinh tế – Đại học Đà Nẵng xin kính báo đoàn khách nước ngoài đến làm việc, nội dung cụ thể như sau:', { alignment: AlignmentType.JUSTIFIED, indent: { firstLine: 567 }, spacing: { before: 140, line: 360 } }),
        reportParagraph('Thành phần đoàn khách:', { spacing: { before: 60, line: 360 } }),
        new Table({ borders: tableBorders, width: { size: 100, type: WidthType.PERCENTAGE }, columnWidths: [520, 1860, 1190, 950, 1420, 1600, 4366], rows: headerRows }),
        ...workSections,
        reportParagraph('Chúng tôi xin báo cáo và đề nghị Quý Cơ quan quan tâm, giúp đỡ. Nếu khách có thay đổi chương trình hoạt động hoặc cần giải quyết thủ tục có liên quan, chúng tôi sẽ kịp thời có văn bản thông báo bổ sung.', { alignment: AlignmentType.JUSTIFIED, indent: { firstLine: 567 }, spacing: { before: 140, line: 360 } }),
        reportParagraph('Trân trọng./.', { indent: { left: 567 }, spacing: { before: 100, line: 360 } }),
        new Table({ borders: noBorder, width: { size: 100, type: WidthType.PERCENTAGE }, columnWidths: [4900, 7006], rows: [new TableRow({ children: [
          new TableCell({ borders: noBorder, width: { size: 4900, type: WidthType.DXA }, children: [
            reportParagraph('Nơi nhận:', { spacing: { before: 100, line: 300 } }),
            ...['- Như trên;', '- Ban KH&HTQT (để báo cáo);', '- Lưu VT, KH&HTQT.'].map((line) => reportParagraph(line, { spacing: { line: 300 } })),
          ] }),
          new TableCell({ borders: noBorder, width: { size: 7006, type: WidthType.DXA }, children: [
            reportParagraph('TL. HIỆU TRƯỞNG', { alignment: AlignmentType.CENTER, bold: true, spacing: { before: 100, line: 300 } }),
            reportParagraph('KT. TRƯỞNG PHÒNG KH&HTQT', { alignment: AlignmentType.CENTER, bold: true, spacing: { line: 300 } }),
            reportParagraph('PHÓ TRƯỞNG PHÒNG', { alignment: AlignmentType.CENTER, bold: true, spacing: { line: 300 } }),
            ...Array.from({ length: 3 }, () => reportParagraph('', { spacing: { line: 300 } })),
            reportParagraph('TS. Bùi Huỳnh Nguyên', { alignment: AlignmentType.CENTER, bold: true, spacing: { line: 300 } }),
          ] }),
        ] })] }),
      ],
    }],
  });

  const blob = await Packer.toBlob(doc);
  const safeReference = String(referenceNumber || '').trim().replace(/[^\w.-]+/g, '_');
  const fileName = safeReference
    ? `Thong_bao_doan_khach_nuoc_ngoai_${safeReference}.docx`
    : 'Thong_bao_doan_khach_nuoc_ngoai.docx';
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = fileName;
  document.body.appendChild(anchor);
  anchor.click();
  anchor.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
