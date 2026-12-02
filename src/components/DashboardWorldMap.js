import React from 'react';
import partnerMapDocument from './PartnerMapDocument';

export default function DashboardWorldMap() {
  return (
    <section className="dashboard-map-embed" aria-label="Bản đồ mạng lưới đối tác quốc tế">
      <iframe
        title="Bản đồ mạng lưới đối tác quốc tế"
        srcDoc={partnerMapDocument}
        loading="lazy"
      />
    </section>
  );
}
