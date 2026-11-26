document.addEventListener("DOMContentLoaded", function () {
  // Sidebar toggle functionality
  const sidebarToggle = document.getElementById("sidebar-toggle");
  const sidebar = document.getElementById("sidebar");
  const mainContent = document.getElementById("main-content");

  sidebarToggle.addEventListener("click", function () {
    const isExpanded = this.getAttribute("aria-expanded") === "true";
    this.setAttribute("aria-expanded", !isExpanded);

    if (window.innerWidth >= 768) {
      sidebar.classList.toggle("collapsed");
      mainContent.classList.toggle("expanded");
    } else {
      sidebar.classList.toggle("show");
    }
  });
});
