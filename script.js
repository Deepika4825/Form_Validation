document.addEventListener("DOMContentLoaded", () => {
  let currentTab = 0;
  const tabs = Array.from(document.querySelectorAll(".tab"));
  const prevBtn = document.getElementById("prevBtn");
  const nextBtn = document.getElementById("nextBtn");
  const regForm = document.getElementById("regForm");
  const successMessage = document.getElementById("successMessage");

  // utility regex
  const rx = {
    rollno: /^[A-Za-z0-9]{3,15}$/,
    phone: /^[6-9]\d{9}$/,
    aadhaar: /^\d{12}$/,
    pincode: /^\d{6}$/,
    marks: /^(100|[0-9]{1,2})(\.\d{1,2})?$/,
    cutoff: /^([0-9]{1,3})(\.\d{1,2})?$/, // check <=200 later
    cgpa: /^([0-9](\.\d{1,2})?|10(\.0{1,2})?)$/,
    percentage: /^(100|[0-9]{1,2})(\.\d{1,2})?$/
  };

  function showTab(n) {
    tabs.forEach((t, i) => {
      t.classList.toggle("active", i === n);
    });
    prevBtn.style.display = n === 0 ? "none" : "inline-block";
    nextBtn.textContent = n === (tabs.length - 1) ? "Submit" : "Next";
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  showTab(currentTab);

  prevBtn.addEventListener("click", () => {
    if (currentTab > 0) {
      currentTab--;
      showTab(currentTab);
    }
  });

  nextBtn.addEventListener("click", () => {
    if (!validateCurrentTab()) return;

    if (currentTab < tabs.length - 1) {
      currentTab++;
      showTab(currentTab);
    } else {
      // final submit
      regForm.style.display = "none";
      successMessage.innerHTML = `🎉 Submitted Successfully!<div style="font-weight:600;margin-top:8px;color:#084c2a">Your response has been recorded.</div>`;
      successMessage.classList.remove("hide");
      successMessage.classList.add("success");
      successMessage.scrollIntoView({ behavior: "smooth", block: "center" });
    }
  });

  /* ---------------------------
     show/hide dependent fields
     --------------------------- */
  const toggle = (id, show) => {
    const el = document.getElementById(id);
    if (!el) return;
    el.classList.toggle("hide", !show);
  };

  document.getElementById("diploma").addEventListener("change", (e) => {
    toggle("diplomaScoreDiv", e.target.value === "Yes");
  });

  document.getElementById("cgpaType").addEventListener("change", (e) => {
    toggle("cgpaDiv", e.target.value === "cgpa");
    toggle("percentageDiv", e.target.value === "percentage");
  });

  document.getElementById("internshipDone").addEventListener("change", (e) => {
    toggle("internshipContainer", e.target.value === "Yes");
  });

  document.getElementById("interested").addEventListener("change", (e) => {
    toggle("interestedFieldDiv", e.target.value === "Yes");
  });

  document.getElementById("backlogs").addEventListener("change", (e) => {
    toggle("backlogCountDiv", e.target.value === "Yes");
  });

  document.getElementById("relocate").addEventListener("change", (e) => {
    toggle("relocateCitiesDiv", e.target.value === "Yes");
  });

  // add internship row
  document.getElementById("addInternship").addEventListener("click", () => {
    const container = document.getElementById("internshipContainer");
    const div = document.createElement("div");
    div.className = "internship-entry";
    div.innerHTML = `
      <label>Company Name:</label>
      <input type="text" name="company[]" required />
      <label>Upload Certificate:</label>
      <input type="file" name="certificate[]" accept=".pdf,.jpg,.png" />
    `;
    container.insertBefore(div, document.getElementById("addInternship"));
  });

  /* ---------------------------
     custom relocate multiselect behavior
     --------------------------- */
  document.querySelectorAll(".selectBox").forEach(box => {
    const targetId = box.dataset.target;
    const menu = document.getElementById(targetId);
    box.addEventListener("click", (ev) => {
      ev.stopPropagation();
      const showing = menu.style.display === "block";
      closeAllCheckboxMenus();
      menu.style.display = showing ? "none" : "block";
    });
    menu.querySelectorAll("input[type='checkbox']").forEach(cb => {
      cb.addEventListener("change", () => {
        const selected = getCheckedValues(targetId);
        box.querySelector(".selectBox-display").textContent = selected.length ? selected.join(", ") : "Select cities";
      });
    });
  });

  window.addEventListener("click", closeAllCheckboxMenus);
  function closeAllCheckboxMenus() {
    document.querySelectorAll(".checkboxes").forEach(c => c.style.display = "none");
  }

  function getCheckedValues(containerId) {
    const c = document.getElementById(containerId);
    if (!c) return [];
    return Array.from(c.querySelectorAll("input[type='checkbox']:checked")).map(i => i.value);
  }

  /* ---------------------------
     validation per tab
     --------------------------- */
  function markInvalid(el) {
    if (!el) return;
    el.classList.add("invalid");
    el.focus({ preventScroll: true });
  }
  function clearInvalid(el) { if(el) el.classList.remove("invalid"); }

  function validateCurrentTab() {
    tabs[currentTab].querySelectorAll(".invalid").forEach(clearInvalid);

    const requiredEls = Array.from(tabs[currentTab].querySelectorAll("input[required], select[required], textarea[required]"))
      .filter(el => !el.closest(".hide"));

    for (const el of requiredEls) {
      const val = (el.value || "").toString().trim();
      if (!val) {
        alert((el.previousElementSibling?.textContent || "This field") + " is required.");
        markInvalid(el);
        return false;
      }
    }

    // Tab 0
    if (currentTab === 0) {
      const roll = document.getElementById("rollno");
      if (roll.value && !rx.rollno.test(roll.value.trim())) { alert("Invalid Roll Number (alphanumeric, 3-15 chars)."); markInvalid(roll); return false; }
      const phone = document.getElementById("phone");
      if (phone.value && !rx.phone.test(phone.value.trim())) { alert("Invalid Phone Number (10 digits, starts 6-9)."); markInvalid(phone); return false; }
      const aad = document.getElementById("aadhaar");
      if (aad.value && !rx.aadhaar.test(aad.value.trim())) { alert("Invalid Aadhaar (12 digits)."); markInvalid(aad); return false; }
      const pinc = document.getElementById("pincode");
      if (pinc.value && !rx.pincode.test(pinc.value.trim())) { alert("Invalid Pincode (6 digits)."); markInvalid(pinc); return false; }
    }

    // Tab 1
    if (currentTab === 1) {
      const m10 = document.getElementById("marks10");
      const m12 = document.getElementById("marks12");
      const cutoff = document.getElementById("cutoff12");
      if (m10.value && (!rx.marks.test(m10.value.trim()) || parseFloat(m10.value) > 100)) { alert("Enter valid 10th marks (0-100)."); markInvalid(m10); return false; }
      if (m12.value && (!rx.marks.test(m12.value.trim()) || parseFloat(m12.value) > 100)) { alert("Enter valid 12th marks (0-100)."); markInvalid(m12); return false; }
      if (cutoff.value && (!rx.cutoff.test(cutoff.value.trim()) || parseFloat(cutoff.value) > 200)) { alert("Enter valid 12th cutoff (<=200)."); markInvalid(cutoff); return false; }

      const type = document.getElementById("cgpaType").value;
      if (!type) { alert("Select CGPA / Percentage type."); markInvalid(document.getElementById("cgpaType")); return false; }
      if (type === "cgpa") {
        const cg = document.getElementById("cgpa");
        if (!cg.value.trim() || !rx.cgpa.test(cg.value.trim())) { alert("Enter valid CGPA (0-10)."); markInvalid(cg); return false; }
      } else if (type === "percentage") {
        const pr = document.getElementById("percentage");
        if (!pr.value.trim() || !rx.percentage.test(pr.value.trim())) { alert("Enter valid Percentage (0-100)."); markInvalid(pr); return false; }
      }
    }

    // Tab 2 (Placement + Resume Upload)
    if (currentTab === 2) {
      if (document.querySelectorAll('input[name="languages"]:checked').length === 0) { alert("Select at least one Programming Language."); return false; }

      if (document.getElementById("interested").value === "Yes") {
        const f = document.getElementById("interestedField");
        if (!f.value.trim()) { alert("Specify interested field/domain."); markInvalid(f); return false; }
      }

      if (document.getElementById("backlogs").value === "Yes") {
        const bc = document.getElementById("backlogCount");
        if (!bc.value || Number(bc.value) < 1) { alert("Enter a valid backlog count."); markInvalid(bc); return false; }
      }

      if (document.getElementById("relocate").value === "Yes") {
        const chosen = getCheckedValues("relocateOptions");
        if (chosen.length === 0) { alert("Choose at least one Relocation City."); return false; }
      }

      const loc1 = document.getElementById("location1");
      const loc2 = document.getElementById("location2");
      if (!loc1.value) { alert("Select Preferred Location 1."); markInvalid(loc1); return false; }
      if (!loc2.value) { alert("Select Preferred Location 2."); markInvalid(loc2); return false; }

      const resume = document.getElementById("resume");
      if (!resume.files.length) { alert("Please upload your Resume."); resume.focus(); return false; }

      const terms = document.getElementById("terms");
      if (!terms.checked) { alert("You must agree to the terms."); terms.focus(); return false; }
    }

    return true;
  }
});
