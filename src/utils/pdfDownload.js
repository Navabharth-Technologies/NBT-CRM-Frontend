/**
 * savePDF - Smart PDF saver that works in both Electron and browser.
 *
 * In Electron: saves directly to the Downloads folder with no dialog.
 * In browser: triggers normal browser download.
 *
 * @param {jsPDF} doc - The jsPDF document instance
 * @param {string} filename - The desired filename (e.g., 'Report_2026-06-09.pdf')
 */
export const savePDF = async (doc, filename) => {
  // Check if running inside Electron
  if (window.electronAPI?.isElectron) {
    try {
      // Prompt user with confirmation dialog (with OK and Cancel buttons)
      const confirmSave = window.confirmDialog
        ? await window.confirmDialog(`Do you want to save this PDF to Downloads?\nFile Name: ${filename}`, 'Download', 'Cancel')
        : window.confirm(`Do you want to save this PDF to Downloads?\nFile Name: ${filename}`);

      if (!confirmSave) {
        return; // User cancelled, do not save
      }

      // Get PDF as base64 string (no dialog, no blob URL)
      const base64 = doc.output('datauristring').split(',')[1];
      const result = await window.electronAPI.savePDF(filename, base64);

      if (result?.success) {
        // Show a brief success toast/alert
        alert(`✅ PDF saved to Downloads:\n${result.filePath}`);
      } else {
        throw new Error(result?.error || 'Unknown error');
      }
    } catch (err) {
      console.error('Electron PDF save error:', err);
      // Fallback to normal save
      doc.save(filename);
    }
  } else {
    // Normal web browser download
    doc.save(filename);
  }
};

