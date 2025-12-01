import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";

// Configuración de la empresa
const COMPANY_INFO = {
  name: 'DinamicDB',
  subtitle: 'Sistema de Control de Inventario y Facturación',
  phone: '(809) 555-0000',
  email: 'info@dinamicdb.com',
  address: 'Santo Domingo, República Dominicana'
};

// Imprimir Factura
export const printInvoice = (invoice) => {
  const doc = new jsPDF();
  const pageWidth = doc.internal.pageSize.width;

  // Header
  doc.setFontSize(20);
  doc.setFont('helvetica', 'bold');
  doc.text(COMPANY_INFO.name, pageWidth / 2, 20, { align: 'center' });

  doc.setFontSize(10);
  doc.setFont('helvetica', 'normal');
  doc.text(COMPANY_INFO.subtitle, pageWidth / 2, 27, { align: 'center' });
  doc.text(`Tel: ${COMPANY_INFO.phone} | Email: ${COMPANY_INFO.email}`, pageWidth / 2, 32, { align: 'center' });

  // Línea separadora
  doc.setLineWidth(0.5);
  doc.line(15, 38, pageWidth - 15, 38);

  // Información de Factura
  doc.setFontSize(16);
  doc.setFont('helvetica', 'bold');
  doc.text('FACTURA', 15, 48);

  doc.setFontSize(10);
  doc.setFont('helvetica', 'normal');
  doc.text(`Número: ${invoice.numero_factura}`, 15, 55);
  doc.text(`Fecha: ${new Date(invoice.created_at).toLocaleDateString('es-DO')}`, 15, 61);
  doc.text(`Usuario: ${invoice.usuario}`, 15, 67);

  // Información del Cliente
  doc.setFont('helvetica', 'bold');
  doc.text('CLIENTE:', 15, 77);
  doc.setFont('helvetica', 'normal');
  doc.text(invoice.cliente_nombre, 15, 83);
  doc.text(`Email: ${invoice.cliente_correo}`, 15, 89);
  doc.text(`Tel: ${invoice.cliente_telefono}`, 15, 95);
  doc.text(`Dir: ${invoice.cliente_direccion}`, 15, 101);

  // Tabla de Items
  const tableData = invoice.items.map(item => [
    item.producto_nombre,
    item.cantidad.toString(),
    `RD$ ${item.precio.toFixed(2)}`,
    `RD$ ${item.subtotal.toFixed(2)}`
  ]);

  autoTable(doc, {
    startY: 110,
    head: [['Producto', 'Cant.', 'Precio', 'Subtotal']],
    body: tableData,
    theme: 'striped',
    headStyles: { fillColor: [37, 99, 235], textColor: 255 },
    styles: { fontSize: 10 },
    columnStyles: {
      0: { cellWidth: 80 },
      1: { cellWidth: 30, halign: 'center' },
      2: { cellWidth: 40, halign: 'right' },
      3: { cellWidth: 40, halign: 'right' }
    }
  });

  // Totales
 // Totales
  const finalY = doc.lastAutoTable.finalY + 10;
  const rightX = pageWidth - 20;  // <-- ESTA ES LA PARTE IMPORTANTE

  const labelX = rightX - 60; // columna izquierda (nombres)
  const valueX = rightX;      // columna derecha (valores)

  doc.setFont('helvetica', 'normal');

  // Subtotal
  doc.text('Subtotal:', labelX, finalY);
  doc.text(`RD$ ${invoice.subtotal.toFixed(2)}`, valueX, finalY, { align: 'right' });

  // ITBIS
  doc.text('ITBIS (18%):', labelX, finalY + 8);
  doc.text(`RD$ ${invoice.itbis.toFixed(2)}`, valueX, finalY + 8, { align: 'right' });

  // Línea separadora
  doc.setLineWidth(0.3);
  doc.line(labelX, finalY + 12, valueX, finalY + 12);

  // TOTAL en negrita y separado
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(12);
  doc.text('TOTAL:', labelX, finalY + 22);
  doc.text(`RD$ ${invoice.total.toFixed(2)}`, valueX, finalY + 22, { align: 'right' });


  // Footer
  doc.setFontSize(8);
  doc.setFont('helvetica', 'italic');
  doc.text('Gracias por su preferencia', pageWidth / 2, doc.internal.pageSize.height - 20, { align: 'center' });
  doc.text(COMPANY_INFO.address, pageWidth / 2, doc.internal.pageSize.height - 15, { align: 'center' });

  // Guardar
  doc.save(`Factura_${invoice.numero_factura}.pdf`);
};

// Imprimir Lista de Clientes
export const printCustomersList = (customers) => {
  const doc = new jsPDF();
  const pageWidth = doc.internal.pageSize.width;

  doc.setFontSize(18);
  doc.setFont('helvetica', 'bold');
  doc.text('LISTADO DE CLIENTES', pageWidth / 2, 20, { align: 'center' });

  doc.setFontSize(10);
  doc.setFont('helvetica', 'normal');
  doc.text(`Generado: ${new Date().toLocaleDateString('es-DO')} ${new Date().toLocaleTimeString('es-DO')}`, pageWidth / 2, 28, { align: 'center' });
  doc.text(`Total de Clientes: ${customers.length}`, pageWidth / 2, 34, { align: 'center' });

  const tableData = customers.map(c => [
    `${c.nombres} ${c.apellidos}`,
    c.cedula,
    c.correo,
    c.telefono,
    `${c.calle}, ${c.sector}`
  ]);

  autoTable(doc, {
    startY: 40,
    head: [['Nombre', 'Cédula', 'Email', 'Teléfono', 'Dirección']],
    body: tableData,
    theme: 'grid',
    headStyles: { fillColor: [37, 99, 235], textColor: 255 },
    styles: { fontSize: 9 },
    columnStyles: {
      0: { cellWidth: 45 },
      1: { cellWidth: 30 },
      2: { cellWidth: 45 },
      3: { cellWidth: 30 },
      4: { cellWidth: 40 }
    }
  });

  doc.save(`Clientes_${new Date().toISOString().split('T')[0]}.pdf`);
};

// Imprimir Lista de Usuarios/Empleados
export const printUsersList = (users) => {
  const doc = new jsPDF();
  const pageWidth = doc.internal.pageSize.width;

  doc.setFontSize(18);
  doc.setFont('helvetica', 'bold');
  doc.text('LISTADO DE USUARIOS', pageWidth / 2, 20, { align: 'center' });

  doc.setFontSize(10);
  doc.setFont('helvetica', 'normal');
  doc.text(`Total de Usuarios: ${users.length}`, pageWidth / 2, 28, { align: 'center' });

  const tableData = users.map(u => [
    u.username,
    u.full_name,
    u.email,
    new Date(u.created_at).toLocaleDateString('es-DO')
  ]);

  autoTable(doc, {
    startY: 35,
    head: [['Usuario', 'Nombre Completo', 'Email', 'Fecha Registro']],
    body: tableData,
    theme: 'grid',
    headStyles: { fillColor: [37, 99, 235] },
    styles: { fontSize: 10 }
  });

  doc.save(`Usuarios_${new Date().toISOString().split('T')[0]}.pdf`);
};

// Imprimir Lista de Facturas
export const printInvoicesList = (invoices) => {
  const doc = new jsPDF();
  const pageWidth = doc.internal.pageSize.width;

  doc.setFontSize(18);
  doc.setFont('helvetica', 'bold');
  doc.text('LISTADO DE FACTURAS', pageWidth / 2, 20, { align: 'center' });

  const totalAmount = invoices.reduce((sum, inv) => sum + inv.total, 0);

  doc.setFontSize(10);
  doc.setFont('helvetica', 'normal');
  doc.text(`Total Facturas: ${invoices.length} | Monto Total: RD$ ${totalAmount.toFixed(2)}`, pageWidth / 2, 28, { align: 'center' });

  const tableData = invoices.map(inv => [
    inv.numero_factura,
    inv.cliente_nombre,
    new Date(inv.created_at).toLocaleDateString('es-DO'),
    `RD$ ${inv.subtotal.toFixed(2)}`,
    `RD$ ${inv.itbis.toFixed(2)}`,
    `RD$ ${inv.total.toFixed(2)}`
  ]);

  autoTable(doc, {
    startY: 35,
    head: [['N° Factura', 'Cliente', 'Fecha', 'Subtotal', 'ITBIS', 'Total']],
    body: tableData,
    theme: 'striped',
    headStyles: { fillColor: [37, 99, 235] },
    styles: { fontSize: 9 },
    columnStyles: {
      3: { halign: 'right' },
      4: { halign: 'right' },
      5: { halign: 'right', fontStyle: 'bold' }
    }
  });

  doc.save(`Facturas_${new Date().toISOString().split('T')[0]}.pdf`);
};

// Imprimir Reporte de Inventario
export const printInventoryReport = (products) => {
  const doc = new jsPDF();
  const pageWidth = doc.internal.pageSize.width;

  doc.setFontSize(18);
  doc.setFont('helvetica', 'bold');
  doc.text('REPORTE DE INVENTARIO', pageWidth / 2, 20, { align: 'center' });

  const totalValue = products.reduce((sum, p) => sum + (p.precio_venta * p.stock_actual), 0);
  const lowStock = products.filter(p => p.stock_actual <= p.stock_minimo).length;

  doc.setFontSize(10);
  doc.setFont('helvetica', 'normal');
  doc.text(`Total Productos: ${products.length} | Productos con Stock Bajo: ${lowStock}`, pageWidth / 2, 28, { align: 'center' });
  doc.text(`Valor Total del Inventario: RD$ ${totalValue.toFixed(2)}`, pageWidth / 2, 34, { align: 'center' });

  const tableData = products.map(p => [
    p.sku,
    p.nombre,
    p.categoria_nombre,
    p.stock_actual.toString(),
    p.stock_minimo.toString(),
    `RD$ ${p.precio_venta.toFixed(2)}`,
    `RD$ ${(p.precio_venta * p.stock_actual).toFixed(2)}`,
    p.stock_actual <= p.stock_minimo ? '⚠️' : '✓'
  ]);

  autoTable(doc, {
    startY: 42,
    head: [['SKU', 'Producto', 'Categoría', 'Stock', 'Mín.', 'Precio', 'Valor Total', 'Estado']],
    body: tableData,
    theme: 'grid',
    headStyles: { fillColor: [37, 99, 235] },
    styles: { fontSize: 8 },
    columnStyles: {
      3: { halign: 'center' },
      4: { halign: 'center' },
      5: { halign: 'right' },
      6: { halign: 'right', fontStyle: 'bold' },
      7: { halign: 'center' }
    }
  });

  doc.save(`Inventario_${new Date().toISOString().split('T')[0]}.pdf`);
};

// Imprimir Lista de Productos
export const printProductsList = (products) => {
  printInventoryReport(products);
};

// Imprimir Proveedores
export const printSuppliersList = (suppliers) => {
  const doc = new jsPDF();
  const pageWidth = doc.internal.pageSize.width;

  doc.setFontSize(18);
  doc.setFont('helvetica', 'bold');
  doc.text('LISTADO DE PROVEEDORES', pageWidth / 2, 20, { align: 'center' });

  doc.setFontSize(10);
  doc.setFont('helvetica', 'normal');
  doc.text(`Total de Proveedores: ${suppliers.length}`, pageWidth / 2, 28, { align: 'center' });

  const tableData = suppliers.map(s => [
    s.nombre,
    s.correo,
    s.telefono,
    s.direccion
  ]);

  autoTable(doc, {
    startY: 35,
    head: [['Nombre', 'Email', 'Teléfono', 'Dirección']],
    body: tableData,
    theme: 'grid',
    headStyles: { fillColor: [37, 99, 235] },
    styles: { fontSize: 10 },
    columnStyles: {
      0: { cellWidth: 50 },
      3: { cellWidth: 60 }
    }
  });

  doc.save(`Proveedores_${new Date().toISOString().split('T')[0]}.pdf`);
};

// Imprimir Orden de Compra
export const printPurchaseOrder = (order) => {
  const doc = new jsPDF();
  const pageWidth = doc.internal.pageSize.width;

  doc.setFontSize(20);
  doc.setFont('helvetica', 'bold');
  doc.text(COMPANY_INFO.name, pageWidth / 2, 20, { align: 'center' });

  doc.setFontSize(10);
  doc.setFont('helvetica', 'normal');
  doc.text(COMPANY_INFO.subtitle, pageWidth / 2, 27, { align: 'center' });

  doc.setLineWidth(0.5);
  doc.line(15, 33, pageWidth - 15, 33);

  doc.setFontSize(16);
  doc.setFont('helvetica', 'bold');
  doc.text('ORDEN DE COMPRA', 15, 43);

  doc.setFontSize(10);
  doc.setFont('helvetica', 'normal');
  doc.text(`Número: ${order.numero_orden}`, 15, 50);
  doc.text(`Fecha: ${new Date(order.created_at).toLocaleDateString('es-DO')}`, 15, 56);

  doc.setFont('helvetica', 'bold');
  doc.text('PROVEEDOR:', 15, 66);
  doc.setFont('helvetica', 'normal');
  doc.text(order.proveedor_nombre, 15, 72);
  doc.text(`Email: ${order.proveedor_correo}`, 15, 78);
  doc.text(`Tel: ${order.proveedor_telefono}`, 15, 84);
  doc.text(`Dir: ${order.proveedor_direccion}`, 15, 90);

  const tableData = order.items.map(item => [
    item.sku,
    item.producto_nombre,
    item.cantidad.toString(),
    `RD$ ${item.precio.toFixed(2)}`,
    `RD$ ${item.subtotal.toFixed(2)}`
  ]);

  autoTable(doc, {
    startY: 98,
    head: [['SKU', 'Producto', 'Cant.', 'Precio', 'Subtotal']],
    body: tableData,
    theme: 'striped',
    headStyles: { fillColor: [249, 115, 22] },
    styles: { fontSize: 10 }
  });

  const finalY = doc.lastAutoTable.finalY + 10;
  const rightX = pageWidth - 60;

  doc.text('Subtotal:', rightX - 35, finalY);
  doc.text(`RD$ ${order.subtotal.toFixed(2)}`, rightX, finalY, { align: 'right' });

  doc.text('ITBIS (18%):', rightX - 35, finalY + 6);
  doc.text(`RD$ ${order.itbis.toFixed(2)}`, rightX, finalY + 6, { align: 'right' });

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(12);
  doc.text('TOTAL:', rightX - 35, finalY + 15);
  doc.text(`RD$ ${order.total.toFixed(2)}`, rightX, finalY + 15, { align: 'right' });

  doc.save(`Orden_Compra_${order.numero_orden}.pdf`);
};

// Imprimir Lista de Órdenes de Compra
export const printPurchaseOrdersList = (orders) => {
  const doc = new jsPDF();
  const pageWidth = doc.internal.pageSize.width;

  doc.setFontSize(18);
  doc.setFont('helvetica', 'bold');
  doc.text('LISTADO DE ÓRDENES DE COMPRA', pageWidth / 2, 20, { align: 'center' });

  const totalAmount = orders.reduce((sum, o) => sum + o.total, 0);

  doc.setFontSize(10);
  doc.setFont('helvetica', 'normal');
  doc.text(`Total Órdenes: ${orders.length} | Monto Total: RD$ ${totalAmount.toFixed(2)}`, pageWidth / 2, 28, { align: 'center' });

  const tableData = orders.map(o => [
    o.numero_orden,
    o.proveedor_nombre,
    new Date(o.created_at).toLocaleDateString('es-DO'),
    `RD$ ${o.total.toFixed(2)}`
  ]);

  autoTable(doc, {
    startY: 35,
    head: [['N° Orden', 'Proveedor', 'Fecha', 'Total']],
    body: tableData,
    theme: 'striped',
    headStyles: { fillColor: [249, 115, 22] },
    styles: { fontSize: 10 },
    columnStyles: {
      3: { halign: 'right', fontStyle: 'bold' }
    }
  });

  doc.save(`Ordenes_Compra_${new Date().toISOString().split('T')[0]}.pdf`);
};
