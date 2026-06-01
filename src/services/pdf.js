import { jsPDF } from "jspdf";

export const generateOSPDF = (os, client) => {
  // Inicializa o documento A4 em milímetros
  const doc = new jsPDF({
    orientation: "portrait",
    unit: "mm",
    format: "a4"
  });

  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();

  // Cores do Design System (Navy, Slate, Gold/Amber)
  const primaryColor = [11, 15, 25]; // #0b0f19
  const accentColor = [99, 102, 241]; // Indigo #6366f1
  const darkGray = [51, 65, 85]; // Slate 700
  const lightGray = [241, 245, 249]; // Slate 100
  const borderColor = [226, 232, 240]; // Slate 200

  // --- CABEÇALHO ---
  // Retângulo do Topo
  doc.setFillColor(...primaryColor);
  doc.rect(0, 0, pageWidth, 40, "F");

  // Nome da Empresa
  doc.setTextColor(255, 255, 255);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(22);
  doc.text("OSFLOW", 15, 20);
  
  doc.setFont("helvetica", "normal");
  doc.setFontSize(9);
  doc.text("Gestão Inteligente de Ordens de Serviço", 15, 27);

  // Detalhes da OS (Canto Superior Direito)
  doc.setFont("helvetica", "bold");
  doc.setFontSize(16);
  doc.text(`ORDEM DE SERVIÇO`, pageWidth - 85, 18);
  
  doc.setFont("helvetica", "normal");
  doc.setFontSize(11);
  doc.setTextColor(...accentColor);
  doc.text(`NÚMERO: #${os.numero}`, pageWidth - 85, 25);
  
  doc.setTextColor(255, 255, 255);
  doc.setFontSize(9);
  doc.text(`Emissão: ${os.data}`, pageWidth - 85, 31);

  // --- CORPO ---
  let y = 52;

  // Bloco 1: Dados do Cliente
  doc.setFillColor(...lightGray);
  doc.rect(15, y, pageWidth - 30, 32, "F");
  
  doc.setTextColor(...primaryColor);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(11);
  doc.text("DADOS DO CLIENTE", 20, y + 7);

  doc.setFont("helvetica", "normal");
  doc.setFontSize(9.5);
  doc.setTextColor(...darkGray);
  doc.text(`Nome: ${client?.nome || os.clienteNome}`, 20, y + 14);
  doc.text(`CPF/CNPJ: ${client?.documento || "Não informado"}`, 20, y + 20);
  doc.text(`WhatsApp: ${client?.whatsapp || "Não informado"}`, 20, y + 26);

  // Endereço (Lado Direito no Bloco)
  doc.text("Endereço de Entrega/Serviço:", pageWidth / 2 + 10, y + 14);
  const splitAddress = doc.splitTextToSize(client?.endereco || "Sem endereço cadastrado", (pageWidth / 2) - 25);
  doc.text(splitAddress, pageWidth / 2 + 10, y + 20);

  y += 42;

  // Bloco 2: Status e Resumo Rápido
  doc.setFont("helvetica", "bold");
  doc.setFontSize(11);
  doc.setTextColor(...primaryColor);
  doc.text("SITUAÇÃO DO AGENDAMENTO", 15, y);
  
  doc.setFont("helvetica", "normal");
  doc.setFontSize(10);
  doc.setTextColor(os.status === "Finalizada" ? [16, 185, 129] : os.status === "Em Andamento" ? [99, 102, 241] : [245, 158, 11]);
  doc.text(os.status.toUpperCase(), 15, y + 6);

  y += 14;

  // Bloco 3: Tabela de Itens (Peças & Serviços)
  // Cabeçalho da Tabela
  doc.setFillColor(...primaryColor);
  doc.rect(15, y, pageWidth - 30, 8, "F");
  
  doc.setTextColor(255, 255, 255);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(9);
  doc.text("ITEM / DESCRIÇÃO", 18, y + 5.5);
  doc.text("TIPO", 95, y + 5.5);
  doc.text("QTD", 125, y + 5.5);
  doc.text("V. UNIT.", 145, y + 5.5);
  doc.text("TOTAL", 175, y + 5.5);

  y += 8;

  // Linhas da Tabela
  doc.setFont("helvetica", "normal");
  doc.setTextColor(...darkGray);
  
  os.itens.forEach((item, index) => {
    // Fundo zebrado sutil
    if (index % 2 === 1) {
      doc.setFillColor(...lightGray);
      doc.rect(15, y, pageWidth - 30, 7.5, "F");
    }
    
    // Linha de borda inferior
    doc.setDrawColor(...borderColor);
    doc.line(15, y + 7.5, pageWidth - 15, y + 7.5);

    doc.text(item.nome, 18, y + 5);
    doc.text(item.tipo, 95, y + 5);
    doc.text(item.quantidade.toString(), 125, y + 5, { align: "center" });
    doc.text(`R$ ${item.venda.toFixed(2)}`, 145, y + 5);
    doc.text(`R$ ${(item.quantidade * item.venda).toFixed(2)}`, 175, y + 5);
    
    y += 7.5;
  });

  y += 10;

  // Bloco 4: Fechamento Financeiro
  const summaryX = pageWidth - 90;
  doc.setDrawColor(...borderColor);
  doc.line(summaryX, y, pageWidth - 15, y);
  
  doc.setFontSize(9.5);
  doc.text("Subtotal de Peças & Serviços:", summaryX + 5, y + 6);
  doc.text(`R$ ${os.subtotal.toFixed(2)}`, pageWidth - 17, y + 6, { align: "right" });

  doc.text(`Desconto Aplicado (${os.descontoPercent}%):`, summaryX + 5, y + 12);
  doc.text(`- R$ ${((os.subtotal * os.descontoPercent) / 100).toFixed(2)}`, pageWidth - 17, y + 12, { align: "right" });

  // Retângulo do Total Geral
  y += 16;
  doc.setFillColor(...primaryColor);
  doc.rect(summaryX, y, 75, 10, "F");
  
  doc.setTextColor(255, 255, 255);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(11);
  doc.text("TOTAL GERAL:", summaryX + 5, y + 6.5);
  doc.text(`R$ ${os.total.toFixed(2)}`, pageWidth - 17, y + 6.5, { align: "right" });

  // Bloco 5: Observações da O.S. (Lado Esquerdo inferior)
  if (os.observacoes) {
    doc.setTextColor(...primaryColor);
    doc.setFont("helvetica", "bold");
    doc.setFontSize(10);
    doc.text("OBSERVAÇÕES:", 15, y - 10);
    
    doc.setFont("helvetica", "normal");
    doc.setFontSize(9);
    doc.setTextColor(...darkGray);
    const splitNotes = doc.splitTextToSize(os.observacoes, summaryX - 25);
    doc.text(splitNotes, 15, y - 4);
  }

  // --- RODAPÉ ---
  // Linhas de assinatura
  const footerY = pageHeight - 35;
  doc.setDrawColor(...borderColor);
  doc.line(25, footerY, 85, footerY);
  doc.line(pageWidth - 85, footerY, pageWidth - 25, footerY);
  
  doc.setFontSize(8);
  doc.setTextColor(...darkGray);
  doc.text("Assinatura do Técnico", 55, footerY + 4, { align: "center" });
  doc.text("Assinatura do Cliente", pageWidth - 55, footerY + 4, { align: "center" });

  // Mensagem final de copyright/economia de infraestrutura
  doc.setFontSize(7.5);
  doc.setTextColor(150, 150, 150);
  doc.text("Faturamento compilado offline via jsPDF - OSFLOW SaaS", pageWidth / 2, pageHeight - 10, { align: "center" });

  // Salva o arquivo diretamente no navegador do cliente
  doc.save(`Ordem_de_Servico_#${os.numero}.pdf`);
};
