let transactions = [];

document.getElementById("fileInput").addEventListener("change", handleFile);
document.getElementById("mineBtn").addEventListener("click", minePatterns);

function handleFile(event) {
  const file = event.target.files[0];
  if (!file) return;

  const fileName = file.name.toLowerCase();

  // --- CSV Upload ---
  if (fileName.endsWith(".csv")) {
    Papa.parse(file, {
      complete: function (results) {
        transactions = results.data
          .map(row => row.join(" ").trim())
          .filter(line => line !== "") // removes empty rows (fixes T16)
          .map(line => line.split(/\s+/).slice(1)); // skip T1, T2 labels
        showDatasetInfo();
      },
    });
  }

  // --- Excel Upload ---
  else if (fileName.endsWith(".xlsx")) {
    const reader = new FileReader();
    reader.onload = function (e) {
      const data = new Uint8Array(e.target.result);
      const workbook = XLSX.read(data, { type: "array" });
      const firstSheet = workbook.Sheets[workbook.SheetNames[0]];
      const sheetData = XLSX.utils.sheet_to_json(firstSheet, { header: 1 });

      transactions = sheetData
        .map(row => row.join(" ").trim())
        .filter(line => line !== "")
        .map(line => line.split(/\s+/).slice(1));

      showDatasetInfo();
    };
    reader.readAsArrayBuffer(file);
  }
}

function showDatasetInfo() {
  const total = transactions.length;
  const uniqueItems = [...new Set(transactions.flat())];
  const datasetStats = document.getElementById("datasetStats");
  const datasetPreview = document.getElementById("datasetPreview");

  datasetStats.innerHTML = `
    <p><strong>Total Transactions:</strong> ${total}</p>
    <p><strong>Unique Items:</strong> ${uniqueItems.length}</p>
    <p><strong>Items:</strong> ${uniqueItems.join(", ")}</p>
  `;

  datasetPreview.innerHTML = "<strong>Preview:</strong><br>" + 
    transactions
      .map((t, i) => `<div>T${i + 1}: ${t.join(", ")}</div>`)
      .join("");
}

function minePatterns() {
  const support = parseFloat(document.getElementById("supportDropdown").value);
  if (transactions.length === 0) {
    alert("⚠️ Please upload a dataset first.");
    return;
  }

  const itemCounts = {};
  const total = transactions.length;

  // Count item frequency
  transactions.forEach((row) => {
    const uniqueItems = [...new Set(row)];
    uniqueItems.forEach((item) => {
      itemCounts[item] = (itemCounts[item] || 0) + 1;
    });
  });

  // Show support for all items
  const supportTable = document.getElementById("supportTable");
  supportTable.innerHTML = `<strong>Relative Support of Items</strong><br><br>`;
  Object.entries(itemCounts).forEach(([item, count]) => {
    const relSupport = (count / total).toFixed(2);
    supportTable.innerHTML += `<div>${item} — Support: ${relSupport}</div>`;
  });

  // Filter frequent items
  const frequentItems = Object.entries(itemCounts)
    .filter(([_, count]) => count / total >= support)
    .map(([item, count]) => ({ 
      itemset: [item], 
      support: (count / total).toFixed(2) 
    }));

  displayResults(frequentItems);
}

function displayResults(itemsets) {
  const output = document.getElementById("output");
  output.innerHTML = "";

  if (itemsets.length === 0) {
    output.innerHTML = "<p>No frequent patterns found for this support threshold.</p>";
    return;
  }

  output.innerHTML = "<strong>Frequent Itemsets:</strong><br><br>";
  itemsets.forEach(({ itemset, support }) => {
    const k = itemset.length; // size of the itemset
    const div = document.createElement("div");
    div.classList.add("itemset");
    div.innerHTML = `<strong>k=${k}: { ${itemset.join(", ")} }</strong> — Support: ${support}`;
    output.appendChild(div);
  });
  function getCombinations(arr, k) {
  const results = [];
  function helper(start, combo) {
    if (combo.length === k) {
      results.push([...combo]);
      return;
    }
    for (let i = start; i < arr.length; i++) {
      combo.push(arr[i]);
      helper(i + 1, combo);
      combo.pop();
    }
  }
  helper(0, []);
  return results;
}

}


