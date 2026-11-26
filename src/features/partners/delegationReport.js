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

function textCell(text, options = {}) {
  return new TableCell({
    borders: tableBorders,
    width: options.width ? { size: options.width, type: WidthType.PERCENTAGE } : undefined,
    verticalAlign: options.verticalAlign,
    children: [new Paragraph({
      alignment: options.alignment || AlignmentType.LEFT,
      spacing: { before: 40, after: 40 },
      children: [new TextRun({ text: String(text ?? ''), size: 20, font: 'Times New Roman', bold: options.bold })],
    })],
  });
}

function centered(text) {
  return new Paragraph({ alignment: AlignmentType.CENTER, children: [new TextRun({ text, size: 22, font: 'Times New Roman', bold: true })] });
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
        spacing: { before: 120, after: 60 },
        children: [new TextRun({ text: `Thời gian và địa điểm làm việc ${delegations.length > 1 ? `(đoàn ${index + 1}: ${name})` : ''}:`, bold: true, size: 22, font: 'Times New Roman' }),
          new TextRun({ text: ` ${formatVisitDate(delegation)} tại Trường Đại học Kinh tế – Đại học Đà Nẵng`, size: 22, font: 'Times New Roman' })],
      }),
      new Paragraph({
        spacing: { after: 60 },
        children: [new TextRun({ text: 'Nội dung làm việc:', bold: true, size: 22, font: 'Times New Roman' }),
          new TextRun({ text: ` ${purpose}`, size: 22, font: 'Times New Roman' })],
      }),
    ];
  });

  const doc = new Document({
    sections: [{
      properties: { page: { margin: { top: 720, right: 720, bottom: 720, left: 720 } } },
      children: [
        new Table({
          borders: noBorder,
          width: { size: 100, type: WidthType.PERCENTAGE },
          rows: [new TableRow({ children: [
            new TableCell({ borders: noBorder, width: { size: 42, type: WidthType.PERCENTAGE }, children: [centered('ĐẠI HỌC ĐÀ NẴNG'), centered('TRƯỜNG ĐẠI HỌC KINH TẾ')] }),
            new TableCell({ borders: noBorder, width: { size: 58, type: WidthType.PERCENTAGE }, children: [centered('CỘNG HÒA XÃ HỘI CHỦ NGHĨA VIỆT NAM'), centered('Độc lập – Tự do – Hạnh phúc')] }),
          ] })],
        }),
        new Paragraph({ alignment: AlignmentType.LEFT, spacing: { before: 160 }, children: [new TextRun({ text: `Số: ${String(referenceNumber || '').trim()}`, size: 22, font: 'Times New Roman' })] }),
        new Paragraph({ alignment: AlignmentType.RIGHT, spacing: { before: -360 }, children: [new TextRun({ text: documentDate ? formatVietnameseDate(documentDate) : 'Đà Nẵng, ngày .... tháng .... năm ......', size: 22, font: 'Times New Roman', italics: true })] }),
        new Paragraph({ alignment: AlignmentType.LEFT, spacing: { before: 220 }, children: [new TextRun({ text: 'Kính gửi:', bold: true, size: 22, font: 'Times New Roman' })] }),
        ...[
          'Phòng Quản lý Xuất Nhập cảnh – Công an thành phố Đà Nẵng;',
          'Phòng An ninh Chính trị nội bộ – Công an thành phố Đà Nẵng;',
          'Sở Ngoại vụ thành phố Đà Nẵng.',
        ].map((line) => new Paragraph({ indent: { left: 500 }, spacing: { after: 20 }, children: [new TextRun({ text: line, size: 22, font: 'Times New Roman' })] })),
        new Paragraph({ spacing: { before: 180, after: 100 }, children: [new TextRun({ text: 'Thực hiện Luật số 47/2014/QH13 ngày 16/6/2014 của Quốc hội Khóa XIII về nhập cảnh, xuất cảnh, quá cảnh, cư trú của người nước ngoài tại Việt Nam, Trường Đại học Kinh tế – Đại học Đà Nẵng xin kính báo đoàn khách nước ngoài đến làm việc, nội dung cụ thể như sau:', size: 22, font: 'Times New Roman' })] }),
        new Paragraph({ spacing: { before: 100, after: 80 }, children: [new TextRun({ text: 'Thành phần đoàn khách:', bold: true, size: 22, font: 'Times New Roman' })] }),
        new Table({ borders: tableBorders, width: { size: 100, type: WidthType.PERCENTAGE }, rows: headerRows }),
        ...workSections,
        new Paragraph({ spacing: { before: 180 }, children: [new TextRun({ text: 'Chúng tôi xin báo cáo và đề nghị Quý Cơ quan quan tâm, giúp đỡ. Nếu khách có thay đổi chương trình hoạt động hoặc cần giải quyết thủ tục có liên quan, chúng tôi sẽ kịp thời có văn bản thông báo bổ sung.', size: 22, font: 'Times New Roman' })] }),
        new Paragraph({ alignment: AlignmentType.RIGHT, spacing: { before: 120 }, children: [new TextRun({ text: 'Trân trọng./.', size: 22, font: 'Times New Roman' })] }),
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
