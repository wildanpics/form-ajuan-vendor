function doGet() {
  return HtmlService.createHtmlOutputFromFile('Index')
    .setTitle('Form Ajuan Pelatihan/Sertifikasi')
    .addMetaTag('viewport', 'width=device-width, initial-scale=1');
}

function processForm(formObject) {
  try {
    const sheetUrls = [
      'https://docs.google.com/spreadsheets/d/1sASC3Me80zWBGPfqIUhaPRKZ4jpK359m-V9a0kuwOyo/edit', // Spreadsheet 1
      'https://docs.google.com/spreadsheets/d/1Zd4plVMj7Z_UczDz8enSMYKI3AgD505AuuQdhNdPGqo/edit'  // Spreadsheet 2
    ];

    let fileUrls = [];
    
    // 1. Upload file ke Drive (cukup sekali proses per submit)
    if (formObject.brosurFiles && formObject.brosurFiles.length > 0) {
      let folders = DriveApp.getFoldersByName("Upload Brosur Pelatihan");
      let folder;
      if (folders.hasNext()) {
        folder = folders.next();
      } else {
        folder = DriveApp.createFolder("Upload Brosur Pelatihan");
      }
      
      for (let i = 0; i < formObject.brosurFiles.length; i++) {
        let fileObj = formObject.brosurFiles[i];
        let data = Utilities.base64Decode(fileObj.data.split(',')[1]);
        let blob = Utilities.newBlob(data, fileObj.type, fileObj.name);
        
        let file = folder.createFile(blob);
        
        // Set agar file bisa dilihat oleh siapa saja yang memiliki link tanpa perlu login/izin
        file.setSharing(DriveApp.Access.ANYONE_WITH_LINK, DriveApp.Permission.VIEW);
        
        fileUrls.push(file.getUrl());
      }
    }
    
    // 2. Siapkan data yang akan dimasukkan ke spreadsheet
    const rowData = [
      new Date(),
      formObject.namaVendor,
      formObject.namaLsp,
      formObject.picVendor,
      formObject.namaSertifikasi,
      formObject.jenisSertifikasi,
      formObject.silabus,
      formObject.biaya, // Angka/nomor bulat dari form
      formObject.metodePelaksanaan,
      formObject.tempatPelaksanaan || "-",
      formObject.tanggalPelaksanaan,
      "", // File Brosur/Proposal (Kolom L)
      "", // Status Approval (Kolom M)
      "", // Approver (Kolom N)
      "", // Tanggal Approval (Kolom O)
      formObject.emailPic // Email PIC (Kolom P)
    ];
    
    let successCount = 0;
    let errors = [];

    // 3. Loop dan masukkan data ke Masing-Masing Spreadsheet
    for (let u = 0; u < sheetUrls.length; u++) {
      try {
        let spreadsheet = SpreadsheetApp.openByUrl(sheetUrls[u]);
        
        // Ambil sheet "Ajuan Vendor", jika tidak ada secara fallback pakai sheet pertama
        let sheet = spreadsheet.getSheetByName("Ajuan Vendor");
        if (!sheet) {
          sheet = spreadsheet.getActiveSheet();
        }
        
        if (sheet.getLastRow() === 0) {
          sheet.appendRow([
            "Timestamp", 
            "Nama Vendor", 
            "Nama LSP/TUK/PJK3",
            "PIC Vendor", 
            "Nama Sertifikasi", 
            "Jenis Sertifikasi",
            "Silabus", 
            "Biaya", 
            "Metode Pelaksanaan", 
            "Tempat Pelaksanaan", 
            "Tanggal Pelaksanaan", 
            "File Brosur/Proposal/Screenshot LSP dan PJK3",
            "Status Approval",
            "Approver",
            "Tanggal Approval",
            "Email PIC"
          ]);
          sheet.getRange(1, 1, 1, 16).setFontWeight("bold").setBackground("#f3f4f6").setHorizontalAlignment("center");
        }

        sheet.appendRow(rowData);

        let lastRow = sheet.getLastRow();

        // Rata tengah semua kolom untuk baris yang baru ditambahkan
        sheet.getRange(lastRow, 1, 1, 16).setHorizontalAlignment("center");

        // Format kolom biaya (Kolom H / 8) agar ada titik ribuan
        sheet.getRange(lastRow, 8).setNumberFormat("#,##0");

        if (fileUrls.length > 0) {
          let cell = sheet.getRange(lastRow, 12); // File Urls kembali ke kolom 12 (L)
          
          let textContent = "";
          let links = [];
          
          for (let i = 0; i < fileUrls.length; i++) {
            let linkText = "[file " + (i + 1) + "]";
            let startPos = textContent.length;
            textContent += linkText;
            let endPos = textContent.length;
            links.push({ url: fileUrls[i], start: startPos, end: endPos });
            
            if (i < fileUrls.length - 1) {
              textContent += ", "; // Koma separator
            }
          }
          
          let richTextBuilder = SpreadsheetApp.newRichTextValue().setText(textContent);
          let textStyle = SpreadsheetApp.newTextStyle()
            .setForegroundColor("#1155cc")
            .setUnderline(true)
            .build();
            
          richTextBuilder.setTextStyle(textStyle);
          
          for (let i = 0; i < links.length; i++) {
            richTextBuilder.setLinkUrl(links[i].start, links[i].end, links[i].url);
          }
          
          cell.setRichTextValue(richTextBuilder.build());
        }
        successCount++;
      } catch (err) {
        errors.push("Spreadsheet " + (u + 1) + ": " + err.toString());
      }
    }
    
    if (successCount === 0) {
      throw new Error("Gagal mengirim ke semua spreadsheet: " + errors.join(" | "));
    }
    
    let finalMessage = successCount === sheetUrls.length 
      ? "Pengajuan Anda berhasil terkirim ke semua spreadsheet!" 
      : "Terikirim ke " + successCount + " spreadsheet. Beberapa error: " + errors.join(", ");

    return { success: true, message: finalMessage };
  } catch (e) {
    return { success: false, message: "Terjadi kesalahan: " + e.toString() };
  }
}
