// Nemesis QR Hub
// Supabase + Admin Authentication

const SUPABASE_URL = "https://oioudjbgrtvkbqhwfosw.supabase.co";

// KEEP YOUR EXISTING PUBLISHABLE KEY HERE
const SUPABASE_PUBLISHABLE_KEY="sb_publishable_eEJjuP4lyJ1AI7peckWdUg_6KvCkv_j";

async function startNemesisQR() {

  if (!window.supabase) {
    const loginMessage = document.getElementById("login-message");
    const adminStatus = document.getElementById("admin-status");

    const message = "✗ Supabase library did not load.";

    if (loginMessage) loginMessage.textContent = message;
    if (adminStatus) adminStatus.textContent = message;

    return;
  }

  const supabase = window.supabase.createClient(
    SUPABASE_URL,
    SUPABASE_PUBLISHABLE_KEY
  );
  
console.log("NEMESIS QR SCRIPT IS RUNNING");
  
  console.log("Nemesis QR Hub loaded successfully.");

  /* =========================
     ADMIN LOGIN
     ========================= */

  const loginForm = document.getElementById("login-form");
  const loginMessage = document.getElementById("login-message");

  if (loginForm && loginMessage) {

    loginForm.addEventListener("submit", async function(event) {

      event.preventDefault();

      const email =
        document.getElementById("email").value.trim();

      const password =
        document.getElementById("password").value;

      const button =
        loginForm.querySelector("button[type='submit']");

      loginMessage.textContent = "Signing in...";

      if (button) {
        button.disabled = true;
      }

      try {

        const { data, error } =
          await supabase.auth.signInWithPassword({
            email: email,
            password: password
          });

        if (error) {

          loginMessage.textContent =
            "✗ " + error.message;

          console.error("Login error:", error);

          if (button) {
            button.disabled = false;
          }

          return;
        }

        if (!data || !data.user) {

          loginMessage.textContent =
            "✗ Login failed. No authenticated user was returned.";

          if (button) {
            button.disabled = false;
          }

          return;
        }

        loginMessage.textContent =
          "✓ Login successful. Opening dashboard...";

        setTimeout(function() {

          window.location.replace("dashboard.html");

        }, 700);

      } catch (error) {

        loginMessage.textContent =
          "✗ Login request failed: " +
          error.message;

        console.error(
          "Authentication request failed:",
          error
        );

        if (button) {
          button.disabled = false;
        }
      }

    });
  }


  /* =========================
     ADMIN DASHBOARD SECURITY
     ========================= */

  const adminStatus =
    document.getElementById("admin-status");

  const logoutButton =
    document.getElementById("logout-button");

  if (adminStatus) {

    async function checkAdminAccess() {

      adminStatus.textContent =
        "Checking administrator access...";

      try {

      const sessionResult = await Promise.race([
  supabase.auth.getSession(),
  new Promise(function(resolve) {
    setTimeout(function() {
      resolve({
        data: { session: null },
        error: new Error("Authentication session check timed out.")
      });
    }, 5000);
  })
]);

const session = sessionResult.data.session;
const sessionError = sessionResult.error;

if (sessionError || !session || !session.user) {

  console.error(
    "Session check failed:",
    sessionError
  );

  adminStatus.textContent =
    "✗ Session check failed. Please log in again.";

  setTimeout(function() {
    window.location.replace("login.html");
  }, 1500);

  return;
}

        const {
  data: isAdmin,
  error: adminError
} = await supabase.rpc("is_nemesis_admin");

if (adminError || !isAdmin) {

  console.error(
    "Administrator verification failed:",
    adminError
  );

  adminStatus.textContent =
    "✗ Administrator access denied.";

  await supabase.auth.signOut();

  setTimeout(function() {

    window.location.replace("login.html");

  }, 1200);

  return;
}

adminStatus.textContent =
  "✓ Administrator authenticated — Admin";

          } catch (error) {

        console.error(
          "Dashboard security check failed:",
          error
        );

        adminStatus.textContent =
          "✗ Administrator verification failed. Returning to login.";

        // Fail closed if the security check crashes.
        try {
          await supabase.auth.signOut();
        } catch (signOutError) {
          console.error(
            "Sign out after security-check failure failed:",
            signOutError
          );
        }

        setTimeout(function() {
          window.location.replace("login.html");
        }, 1200);

               return;
      }
    }

    checkAdminAccess();
}
  


  /* =========================
     SIGN OUT
     ========================= */

  if (logoutButton) {

    logoutButton.addEventListener(
      "click",
      async function() {

        logoutButton.textContent =
          "Signing out...";

        const { error } =
          await supabase.auth.signOut();

        if (error) {

          console.error(
            "Sign out error:",
            error
          );

          logoutButton.textContent =
            "Sign Out";

          return;
        }

        window.location.replace("login.html");
      }
    );
  }
    /* =========================
     CUSTOMER MANAGEMENT
     ========================= */

  const addCustomerButton =
    document.getElementById("add-customer-button");

  const customerFormContainer =
    document.getElementById("customer-form-container");

  const cancelCustomerButton =
    document.getElementById("cancel-customer-button");

  const customerForm =
    document.getElementById("customer-form");

  const customerMessage =
    document.getElementById("customer-message");

  const customerList =
    document.getElementById("customer-list");


  /* SHOW CUSTOMER FORM */

  if (addCustomerButton && customerFormContainer) {

    addCustomerButton.addEventListener(
      "click",
      function() {

        customerFormContainer.hidden = false;
        addCustomerButton.hidden = true;

      }
    );

  }


  /* CANCEL CUSTOMER FORM */

  if (cancelCustomerButton && customerFormContainer) {

    cancelCustomerButton.addEventListener(
      "click",
      function() {

        customerFormContainer.hidden = true;

        if (addCustomerButton) {
          addCustomerButton.hidden = false;
        }

        if (customerMessage) {
          customerMessage.textContent = "";
        }

      }
    );

  }


  /* LOAD CUSTOMERS */

  async function loadCustomers() {

    if (!customerList) {
      return;
    }

    customerList.innerHTML =
      "<p>Loading customers...</p>";

    const {
      data: customers,
      error
    } = await supabase
      .from("customers")
      .select(
        "id, customer_code, customer_type, name, status, created_at"
      )
      .order(
        "created_at",
        { ascending: false }
      );

    if (error) {

      console.error(
        "Customer loading failed:",
        error
      );

    customerList.innerHTML =
  "<p>Unable to load customers: " +
  error.message +
  "</p>";
      return;
    }

    if (!customers || customers.length === 0) {

      customerList.innerHTML =
        "<p>No customers yet.</p>";

      return;
    }

    customerList.innerHTML = "";

    customers.forEach(function(customer) {

      const customerCard =
        document.createElement("div");

      customerCard.className =
        "customer-item";

      customerCard.innerHTML = `
        <strong>${customer.name}</strong>
        <span>Code: ${customer.customer_code}</span>
        <span>Type: ${customer.customer_type}</span>
        <span>Status: ${customer.status}</span>
      `;

      customerList.appendChild(customerCard);

    });

  }


  /* SAVE CUSTOMER */

  if (customerForm) {

    customerForm.addEventListener(
      "submit",
      async function(event) {

        event.preventDefault();

        const customerName =
          document.getElementById(
            "customer-name"
          ).value.trim();

        const customerType =
          document.getElementById(
            "customer-type"
          ).value;

        const customerStatus =
          document.getElementById(
            "customer-status"
          ).value;


        if (
          !customerName ||
          !customerType ||
          !customerStatus
        ) {

          if (customerMessage) {
            customerMessage.textContent =
              "Please complete all fields.";
          }

          return;
        }


        if (customerMessage) {
          customerMessage.textContent =
            "Saving customer...";
        }


        const customerCode =
          "NQR-" +
          Date.now().toString().slice(-8);


        const {
          error
        } = await supabase
          .from("customers")
          .insert({
            customer_code: customerCode,
            customer_type: customerType,
            name: customerName,
            status: customerStatus
          });


        if (error) {

          console.error(
            "Customer save failed:",
            error
          );

          if (customerMessage) {
            customerMessage.textContent =
              "✗ Unable to save customer.";
          }

          return;
        }


      if (customerMessage) {
  customerMessage.textContent =
    "✓ Customer saved successfully.";
      }


        customerForm.reset();

        document.getElementById(
          "customer-status"
        ).value = "active";


        await loadCustomers();


        setTimeout(function() {

          customerFormContainer.hidden = true;
          addCustomerButton.hidden = false;

          if (customerMessage) {
            customerMessage.textContent = "";
          }

        }, 1000);

      }
    );

  }


  /* LOAD CUSTOMER LIST */
  /* =========================
     BUSINESS PROFILE MANAGEMENT
     ========================= */

  const profileCustomer =
    document.getElementById("profile-customer");

  const businessProfileFormContainer =
    document.getElementById(
      "business-profile-form-container"
    );

  const businessProfileForm =
    document.getElementById(
      "business-profile-form"
    );

  const cancelBusinessProfileButton =
    document.getElementById(
      "cancel-business-profile-button"
    );

  const businessProfileMessage =
    document.getElementById(
      "business-profile-message"
    );

  const businessProfileList =
    document.getElementById(
      "business-profile-list"
    );

  /* LOAD CUSTOMERS INTO BUSINESS PROFILE SELECT */

  async function loadProfileCustomers() {

    if (!profileCustomer) {
      return;
    }

    const {
      data: customers,
      error
    } = await supabase
      .from("customers")
      .select("id, name, customer_code")
      .order("created_at", { ascending: false });

    if (error) {

      console.error(
        "Profile customer loading failed:",
        error
      );

      return;
    }

    profileCustomer.innerHTML =
      '<option value="">Select a customer</option>';

    customers.forEach(function(customer) {

      const option =
        document.createElement("option");

      option.value = customer.id;

      option.textContent =
        customer.name +
        " (" +
        customer.customer_code +
        ")";

      profileCustomer.appendChild(option);

    });

  }


  /* SHOW BUSINESS PROFILE FORM */

  if (
    profileCustomer &&
    businessProfileFormContainer
  ) {

    profileCustomer.addEventListener(
      "change",
      function() {

        if (profileCustomer.value) {

          businessProfileFormContainer.hidden =
            false;

        } else {

          businessProfileFormContainer.hidden =
            true;

        }

      }
    );

  }


  await loadProfileCustomers();

  /* LOAD BUSINESS PROFILES */

  async function loadBusinessProfiles() {

    if (!businessProfileList) {
      return;
    }

    businessProfileList.innerHTML =
      "<p>Loading business profiles...</p>";

    const {
      data: profiles,
      error
    } = await supabase
      .from("business_profiles")
      .select(`
        id,
        customer_id,
        category,
        description,
        logo_url,
        phone,
        whatsapp,
        email,
        address,
        location_url,
        website_url,
        opening_hour,
        created_at
      `)
      .order(
        "created_at",
        { ascending: false }
      );

    if (error) {

      console.error(
        "Business profile loading failed:",
        error
      );

      businessProfileList.innerHTML =
        "<p>Unable to load business profiles: " +
        error.message +
        "</p>";

      return;
    }

    if (!profiles || profiles.length === 0) {

      businessProfileList.innerHTML =
        "<p>No business profiles yet.</p>";

      return;
    }

    businessProfileList.innerHTML = "";

    profiles.forEach(function(profile) {

      const profileCard =
        document.createElement("div");

      profileCard.className =
        "customer-item";

      profileCard.innerHTML = `
        <strong>${profile.category || "Business"}</strong>
        <span>${profile.description || ""}</span>
        <span>Phone: ${profile.phone || "Not provided"}</span>
        <span>WhatsApp: ${profile.whatsapp || "Not provided"}</span>
        <span>Email: ${profile.email || "Not provided"}</span>
        <span>Address: ${profile.address || "Not provided"}</span>
        <span>Opening: ${profile.opening_hour || "Not provided"}</span>
      `;

      businessProfileList.appendChild(
        profileCard
      );

    });

  }

/* CANCEL BUSINESS PROFILE FORM */

if (
  cancelBusinessProfileButton &&
  businessProfileFormContainer
) {

  cancelBusinessProfileButton.addEventListener(
    "click",
    function() {

      businessProfileFormContainer.hidden = true;

      businessProfileForm.reset();

      profileCustomer.value = "";

      if (businessProfileMessage) {
        businessProfileMessage.textContent = "";
      }

    }
  );

                  }
  


  /* SAVE BUSINESS PROFILE */

  if (businessProfileForm) {

    businessProfileForm.addEventListener(
      "submit",
      async function(event) {

        event.preventDefault();

        const customerId =
          profileCustomer.value;

        const category =
          document.getElementById(
            "profile-category"
          ).value.trim();

        const description =
          document.getElementById(
            "profile-description"
          ).value.trim();

        const logoUrl =
          document.getElementById(
            "profile-logo-url"
          ).value.trim();

        const phone =
          document.getElementById(
            "profile-phone"
          ).value.trim();

        const whatsapp =
          document.getElementById(
            "profile-whatsapp"
          ).value.trim();

        const email =
          document.getElementById(
            "profile-email"
          ).value.trim();

        const address =
          document.getElementById(
            "profile-address"
          ).value.trim();

        const locationUrl =
          document.getElementById(
            "profile-location-url"
          ).value.trim();

        const websiteUrl =
          document.getElementById(
            "profile-website-url"
          ).value.trim();

        const openingHour =
          document.getElementById(
            "profile-opening-hour"
          ).value.trim();


        if (!customerId || !category) {

          if (businessProfileMessage) {
            businessProfileMessage.textContent =
              "Please select a customer and enter a category.";
          }

          return;
        }


        if (businessProfileMessage) {
          businessProfileMessage.textContent =
            "Saving business profile...";
        }


        const {
          error
        } = await supabase
          .from("business_profiles")
          .insert({

            customer_id: customerId,
            category: category,
            description: description,
            logo_url: logoUrl,
            phone: phone,
            whatsapp: whatsapp,
            email: email,
            address: address,
            location_url: locationUrl,
            website_url: websiteUrl,
            opening_hour: openingHour

          });


        if (error) {

          console.error(
            "Business profile save failed:",
            error
          );

          if (businessProfileMessage) {
            businessProfileMessage.textContent =
              "✗ Unable to save business profile: " +
              error.message;
          }

          return;
        }


        if (businessProfileMessage) {
          businessProfileMessage.textContent =
            "✓ Business profile saved successfully.";
        }


        businessProfileForm.reset();

        await loadBusinessProfiles();

      }
    );

  }

/* LOAD SERVICES */

const serviceCustomer =
  document.getElementById("service-customer");

const serviceFormContainer =
  document.getElementById("service-form-container");

const serviceForm =
  document.getElementById("service-form");

const cancelServiceButton =
  document.getElementById("cancel-service-button");

const serviceMessage =
  document.getElementById("service-message");

const serviceList =
  document.getElementById("service-list");

/* SERVICE EDIT MODE */
let editingServiceId = null;
/* LOAD CUSTOMERS INTO SERVICES SELECT */

async function loadServiceCustomers() {

  if (!serviceCustomer) {
    return;
  }

  const {
    data: customers,
    error
  } = await supabase
    .from("customers")
    .select("id, name, customer_code")
    .order(
      "created_at",
      { ascending: false }
    );

  if (error) {

    console.error(
      "Service customer loading failed:",
      error
    );

    return;
  }

  serviceCustomer.innerHTML =
    '<option value="">Select a customer</option>';

  customers.forEach(function(customer) {

    const option =
      document.createElement("option");

    option.value = customer.id;

    option.textContent =
      customer.name +
      " (" +
      customer.customer_code +
      ")";

    serviceCustomer.appendChild(option);

  });

}


/* SHOW SERVICE FORM */

if (
  serviceCustomer &&
  serviceFormContainer
) {

  serviceCustomer.addEventListener(
    "change",
    function() {

      if (serviceCustomer.value) {

        serviceFormContainer.hidden =
          false;

        loadServices();

      } else {

        serviceFormContainer.hidden =
          true;

        if (serviceList) {

          serviceList.innerHTML =
            "<p>Select a customer to manage their services.</p>";

        }

      }

    }
  );

}


/* LOAD SERVICES */

async function loadServices() {

  if (
    !serviceCustomer ||
    !serviceList ||
    !serviceCustomer.value
  ) {

    return;

  }

  serviceList.innerHTML =
    "<p>Loading services...</p>";

  const {
    data: services,
    error
  } = await supabase
    .from("services")
    .select(`
      id,
      customer_id,
      name,
      description,
      price,
      image_url,
      sort_order,
      active
    `)
    .eq(
      "customer_id",
      serviceCustomer.value
    )
    .order(
      "sort_order",
      { ascending: true }
    );

  if (error) {

    console.error(
      "Services loading failed:",
      error
    );

    serviceList.innerHTML =
      "<p>Unable to load services: " +
      error.message +
      "</p>";

    return;
  }

  if (!services || services.length === 0) {

    serviceList.innerHTML =
      "<p>No services added for this customer yet.</p>";

    return;

  }

  serviceList.innerHTML = "";

  services.forEach(function(service) {

  const serviceCard =
    document.createElement("div");

  serviceCard.className =
    "customer-item";

  serviceCard.innerHTML = `
    <strong>${service.name || "Unnamed Service"}</strong>
    <span>${service.description || ""}</span>
    <span>Price: ${service.price ?? "Not provided"}</span>
    <span>Status: ${
      service.active ? "Active" : "Inactive"
    }</span>
    <span>Display Order: ${
      service.sort_order ?? 0
    }</span>
  `;

  const deleteButton =
    document.createElement("button");

  deleteButton.type = "button";

  deleteButton.className =
    "button secondary-button";

  deleteButton.textContent =
    "Delete Service";

  deleteButton.addEventListener(
    "click",
    async function() {

      const confirmed =
        confirm(
          "Delete this service?\n\n" +
          service.name
        );

      if (!confirmed) {
        return;
      }

      deleteButton.disabled = true;

      deleteButton.textContent =
        "Deleting...";

      const {
        error
      } = await supabase
        .from("services")
        .delete()
        .eq("id", service.id);

      if (error) {

        console.error(
          "Service deletion failed:",
          error
        );

        alert(
          "Unable to delete service: " +
          error.message
        );

        deleteButton.disabled = false;

        deleteButton.textContent =
          "Delete Service";

        return;
      }

      await loadServices();

    }
  );
const editButton = document.createElement("button");

editButton.type = "button";
editButton.className = "button";
editButton.textContent = "Edit Service";

editButton.addEventListener("click", function() {
  editingServiceId = service.id;

  document.getElementById("service-name").value =
    service.name || "";

  document.getElementById("service-description").value =
    service.description || "";

  document.getElementById("service-price").value =
    service.price ?? "";

  document.getElementById("service-image-url").value =
    service.image_url || "";

  document.getElementById("service-sort-order").value =
    service.sort_order ?? 0;

  document.getElementById("service-active").value =
    String(service.active);

  serviceFormContainer.hidden = false;

  if (serviceMessage) {
    serviceMessage.textContent =
      "Editing service: " + service.name;
  }

  document.getElementById("service-name").focus();
});

serviceCard.appendChild(editButton);

  serviceCard.appendChild(
    deleteButton
  );

  serviceList.appendChild(
    serviceCard
  );

});

}


/* SAVE SERVICE */

if (serviceForm) {

  serviceForm.addEventListener(
    "submit",
    async function(event) {

      event.preventDefault();

      const customerId =
        serviceCustomer.value;

      const serviceName =
        document.getElementById(
          "service-name"
        ).value.trim();

      const serviceDescription =
        document.getElementById(
          "service-description"
        ).value.trim();

      const servicePrice =
        document.getElementById(
          "service-price"
        ).value;

      const serviceImageUrl =
        document.getElementById(
          "service-image-url"
        ).value.trim();

      const serviceSortOrder =
        document.getElementById(
          "service-sort-order"
        ).value;

      const serviceActive =
        document.getElementById(
          "service-active"
        ).value === "true";


      if (
        !customerId ||
        !serviceName
      ) {

        if (serviceMessage) {

          serviceMessage.textContent =
            "Please select a customer and enter a service name.";

        }

        return;

      }


      if (
        servicePrice === "" ||
        Number(servicePrice) < 0
      ) {

        if (serviceMessage) {

          serviceMessage.textContent =
            "Please enter a valid price.";

        }

        return;

      }


      if (serviceMessage) {

        serviceMessage.textContent =
          "Saving service...";

      }


      
let saveQuery;

const serviceData = {
  customer_id: customerId,
  name: serviceName,
  description: serviceDescription,
  price: Number(servicePrice),
  image_url: serviceImageUrl,
  sort_order: Number(serviceSortOrder || 0),
  active: serviceActive
};

if (editingServiceId) {
  saveQuery = supabase
    .from("services")
    .update(serviceData)
    .eq("id", editingServiceId)
    .eq("customer_id", customerId);
} else {
  saveQuery = supabase
    .from("services")
    .insert(serviceData);
}

const { error } = await saveQuery;

      if (error) {

        console.error(
          "Service save failed:",
          error
        );

        if (serviceMessage) {

          serviceMessage.textContent =
            "✗ Unable to save service: " +
            error.message;

        }

        return;

      }


      if (serviceMessage) {

        serviceMessage.textContent =
          "✓ Service saved successfully.";

      }


    
  serviceForm.reset();
editingServiceId = null;

      document.getElementById(
        "service-sort-order"
      ).value = "0";

      document.getElementById(
        "service-active"
      ).value = "true";


      await loadServices();

    }
  );

}

/* CANCEL SERVICE FORM */

if (
  cancelServiceButton &&
  serviceFormContainer
) {

  cancelServiceButton.addEventListener(
    "click",
    function() {
editingServiceId = null;
serviceForm.reset();

document.getElementById("service-sort-order").value = "0";
document.getElementById("service-active").value = "true";

      serviceFormContainer.hidden =
        true;

      if (serviceMessage) {

        serviceMessage.textContent =
          "";

      }

    }
  );

}


/* LOAD SERVICES CUSTOMERS */

if (serviceCustomer) {

  await loadServiceCustomers();

  if (serviceCustomer.options.length > 1) {

    serviceCustomer.selectedIndex = 1;

    serviceFormContainer.hidden = false;

    await loadServices();

  }

}
/* =========================
   QR DESTINATION MANAGEMENT
   ========================= */

const destinationCustomer =
  document.getElementById("destination-customer");

const destinationFormContainer =
  document.getElementById(
    "destination-form-container"
  );

const destinationForm =
  document.getElementById("destination-form");

const cancelDestinationButton =
  document.getElementById(
    "cancel-destination-button"
  );

const destinationMessage =
  document.getElementById(
    "destination-message"
  );

const destinationList =
  document.getElementById("destination-list");


/* LOAD CUSTOMERS INTO DESTINATION SELECT */

async function loadDestinationCustomers() {

  if (!destinationCustomer) {
    return;
  }

  destinationCustomer.innerHTML =
    '<option value="">Select a customer</option>';

  if (
    serviceCustomer &&
    serviceCustomer.options.length > 1
  ) {

    Array.from(
      serviceCustomer.options
    ).forEach(function(option, index) {

      if (index === 0) {
        return;
      }

      const destinationOption =
        document.createElement("option");

      destinationOption.value =
        option.value;

      destinationOption.textContent =
        option.textContent;

      destinationCustomer.appendChild(
        destinationOption
      );

    });

  }

}


/* LOAD DESTINATIONS */

async function loadDestinations() {

  if (
    !destinationCustomer ||
    !destinationList ||
    !destinationCustomer.value
  ) {
    return;
  }

  destinationList.innerHTML =
    "<p>Loading destinations...</p>";

  const {
    data: destinations,
    error
  } = await supabase
    .from("qr_destinations")
    .select(`
      id,
      customer_id,
      slug,
      destination_type,
      status,
      created_at
    `)
    .eq(
      "customer_id",
      destinationCustomer.value
    )
    .order(
      "created_at",
      { ascending: false }
    );

  if (error) {

    console.error(
      "Destination loading failed:",
      error
    );

    destinationList.innerHTML =
      "<p>Unable to load destinations: " +
      error.message +
      "</p>";

    return;
  }

  if (
    !destinations ||
    destinations.length === 0
  ) {

    destinationList.innerHTML =
      "<p>No QR destinations added for this customer yet.</p>";

    return;
  }

  destinationList.innerHTML = "";

  destinations.forEach(
    function(destination) {

      const destinationCard =
        document.createElement("div");

      destinationCard.className =
        "customer-item";

      destinationCard.innerHTML = `
        <strong>${destination.slug}</strong>
        <span>Type: ${
          destination.destination_type
        }</span>
        <span>Status: ${
          destination.status
        }</span>
      `;
/* EDIT DESTINATION BUTTON */

const editDestinationButton =
  document.createElement("button");

editDestinationButton.type = "button";
editDestinationButton.className = "button";
editDestinationButton.textContent = "Edit Destination";

editDestinationButton.addEventListener(
  "click",
  function() {

    editingDestinationId = destination.id;

    document.getElementById(
      "destination-slug"
    ).value = destination.slug || "";

    document.getElementById(
      "destination-type"
    ).value = destination.destination_type || "business";

    document.getElementById(
      "destination-status"
    ).value = destination.status || "active";

    destinationFormContainer.hidden = false;

    if (destinationMessage) {
      destinationMessage.textContent =
        "Editing destination: " + destination.slug;
    }

    document.getElementById(
      "destination-slug"
    ).focus();

  }
);

destinationCard.appendChild(
  editDestinationButton
);
      destinationList.appendChild(
        destinationCard
      );

    }
  );

}


/* SHOW DESTINATION FORM */

if (
  destinationCustomer &&
  destinationFormContainer
) {

  destinationCustomer.addEventListener(
    "change",
    function() {

      if (destinationCustomer.value) {

        destinationFormContainer.hidden =
          false;

        loadDestinations();

      } else {

        destinationFormContainer.hidden =
          true;

        if (destinationList) {

          destinationList.innerHTML =
            "<p>Select a customer to manage QR destinations.</p>";

        }

      }

    }
  );

}


/* SAVE DESTINATION */

if (destinationForm) {

  destinationForm.addEventListener(
    "submit",
    async function(event) {

      event.preventDefault();

      const customerId =
        destinationCustomer.value;

      const slug =
        document.getElementById(
          "destination-slug"
        ).value.trim().toLowerCase();

      const destinationType =
        document.getElementById(
          "destination-type"
        ).value;

      const status =
        document.getElementById(
          "destination-status"
        ).value;

      if (!customerId || !slug) {

        if (destinationMessage) {
          destinationMessage.textContent =
            "Please select a customer and enter a destination slug.";
        }

        return;
      }

      if (destinationMessage) {
        destinationMessage.textContent =
          editingDestinationId
            ? "Updating destination..."
            : "Saving destination...";
      }

      const destinationData = {
        customer_id: customerId,
        slug: slug,
        destination_type: destinationType,
        status: status
      };

      let saveDestinationQuery;

      if (editingDestinationId) {

        saveDestinationQuery = supabase
          .from("qr_destinations")
          .update(destinationData)
          .eq("id", editingDestinationId)
          .eq("customer_id", customerId);

      } else {

        saveDestinationQuery = supabase
          .from("qr_destinations")
          .insert(destinationData);

      }

      const {
        data: savedDestination,
        error
      } = await saveDestinationQuery
        .select("id")
        .maybeSingle();

      if (error) {

        console.error(
          "Destination save failed:",
          error
        );

        if (destinationMessage) {
          destinationMessage.textContent =
            "✗ Unable to save destination: " +
            error.message;
        }

        return;
      }

      if (!savedDestination) {

        if (destinationMessage) {
          destinationMessage.textContent =
            "✗ Destination was not found or could not be updated.";
        }

        return;
      }

      if (editingDestinationId) {

        if (destinationMessage) {
          destinationMessage.textContent =
            "✓ QR destination updated successfully. You can continue editing.";
        }

      } else {

        if (destinationMessage) {
          destinationMessage.textContent =
            "✓ QR destination added successfully.";
        }

        destinationForm.reset();

        document.getElementById(
          "destination-type"
        ).value = "business";

        document.getElementById(
          "destination-status"
        ).value = "active";

      }

      await loadDestinations();

    }
  );

}


/* CANCEL DESTINATION FORM */

if (
  cancelDestinationButton &&
  destinationFormContainer
) {

  cancelDestinationButton.addEventListener(
    "click",
    function() {

      editingDestinationId = null;

      destinationForm.reset();

      document.getElementById(
        "destination-type"
      ).value = "business";

      document.getElementById(
        "destination-status"
      ).value = "active";

      destinationFormContainer.hidden = true;

      if (destinationMessage) {
        destinationMessage.textContent = "";
      }

    }
  );

}


/* DESTINATION EDIT MODE */
let editingDestinationId = null;

/* LOAD DESTINATION CUSTOMERS */

if (destinationCustomer) {

  await loadDestinationCustomers();

    }
  /* =========================
   QR CODE MANAGEMENT
   ========================= */

const qrCodeDestination =
  document.getElementById("qr-code-destination");

const qrCodeFormContainer =
  document.getElementById("qr-code-form-container");

const qrCodeForm =
  document.getElementById("qr-code-form");

const cancelQrCodeButton =
  document.getElementById("cancel-qr-code-button");

const qrCodeMessage =
  document.getElementById("qr-code-message");

const qrCodeList =
  document.getElementById("qr-code-list");


/* LOAD QR DESTINATIONS */

async function loadQrCodeDestinations() {

  if (!qrCodeDestination) {
    return;
  }

  qrCodeDestination.innerHTML =
    '<option value="">Select a QR destination</option>';

  const {
    data: destinations,
    error
  } = await supabase
    .from("qr_destinations")
    .select(
      "id, customer_id, slug, destination_type, status"
    )
    .order(
      "slug",
      { ascending: true }
    );

  if (error) {

    console.error(
      "QR destination loading failed:",
      error
    );

    return;
  }

  if (!destinations) {
    return;
  }

  destinations.forEach(
    function(destination) {

      const option =
        document.createElement("option");

      option.value =
        destination.id;

      option.textContent =
        destination.slug +
        " (" +
        destination.destination_type +
        ", " +
        destination.status +
        ")";

      qrCodeDestination.appendChild(
        option
      );

    }
  );

}

/* =========================
   GENERATE AND UPLOAD QR CODE
   ========================= */

async function generateAndUploadQrCode(qrCodeId, destinationId) {

  if (typeof QRCode === "undefined") {

    alert("QR generator library is not available.");

    return;

  }


 const { data: destination, error: destinationError } =
  await supabase
    .from("qr_destinations")
    .select("slug")
    .eq("id", destinationId)
    .single();

if (destinationError || !destination) {
  throw new Error("Could not find the QR destination.");
}

const qrTargetUrl =
  "https://duncancerullo2-pixel.github.io/nemesis-qr-hub/qr.html?slug=" +
  encodeURIComponent(destination.slug);


  const qrContainer =
    document.createElement("div");

  qrContainer.style.position =
    "fixed";

  qrContainer.style.left =
    "-10000px";

  qrContainer.style.top =
    "-10000px";

  document.body.appendChild(
    qrContainer
  );


  try {

    new QRCode(
      qrContainer,
      {
        text: qrTargetUrl,
        width: 300,
        height: 300,
        correctLevel:
          QRCode.CorrectLevel.H
      }
    );


    await new Promise(
      function(resolve) {
        setTimeout(
          resolve,
          500
        );
      }
    );


    const canvas =
      qrContainer.querySelector(
        "canvas"
      );


    if (!canvas) {

      throw new Error(
        "QR image could not be generated."
      );

    }


    const blob =
      await new Promise(
        function(resolve, reject) {

          canvas.toBlob(
            function(result) {

              if (result) {
                resolve(result);
              } else {
                reject(
                  new Error(
                    "Unable to create PNG file."
                  )
                );
              }

            },
            "image/png"
          );

        }
      );


    const filePath =
  destinationId +
  "/" +
  qrCodeId +
  "-" +
  Date.now() +
  ".png";


    const {
  data: uploadData,
  error: uploadError
} =
  await supabase.storage
    .from("qr-codes")
    .upload(
      filePath,
      blob,
      {
        contentType:
          "image/png",
        upsert: false
      }
    );

console.log("UPLOAD RESULT:", uploadData, uploadError);


    if (uploadError) {
  throw new Error(
    "STORAGE UPLOAD FAILED\n" +
    "Message: " + uploadError.message + "\n" +
    "Status: " + (uploadError.statusCode || "unknown") + "\n" +
    "Name: " + (uploadError.name || "unknown")
  );
    }


    const {
      data: publicUrlData
    } =
      supabase.storage
        .from("qr-codes")
        .getPublicUrl(
          filePath
        );


    const publicUrl =
      publicUrlData.publicUrl;


    const {
      error: updateError
    } =
      await supabase
        .from("qr_codes")
        .update({
          file_url:
            publicUrl
        })
        .eq(
          "id",
          qrCodeId
        );


    if (updateError) {

  throw new Error(
    "QR_CODES UPDATE FAILED: " +
    updateError.message
  );

    }


    alert(
      "QR code generated and uploaded successfully."
    );


    await loadQrCodes();

  }
  catch (error) {

    console.error(
      "QR generation failed:",
      error
    );

    alert(
      "QR generation failed: " +
      error.message
    );

  }
  finally {

    qrContainer.remove();

  }

}
/* LOAD QR CODES */

async function loadQrCodes() {

  if (
    !qrCodeDestination ||
    !qrCodeList ||
    !qrCodeDestination.value
  ) {
    return;
  }

  qrCodeList.innerHTML =
    "<p>Loading QR codes...</p>";

  const {
    data: qrCodes,
    error
  } = await supabase
    .from("qr_codes")
    .select(
      "id, destination_id, qr_format, file_url, status, created_at, updated_at"
    )
    .eq(
      "destination_id",
      qrCodeDestination.value
    )
    .order(
      "created_at",
      { ascending: false }
    );

  if (error) {

    console.error(
      "QR code loading failed:",
      error
    );

    qrCodeList.innerHTML =
      "<p>Unable to load QR codes: " +
      error.message +
      "</p>";

    return;
  }

  if (
    !qrCodes ||
    qrCodes.length === 0
  ) {

    qrCodeList.innerHTML =
      "<p>No QR codes created for this destination yet.</p>";

    return;
  }

  qrCodeList.innerHTML = "";

  qrCodes.forEach(
    function(qrCode) {

      const qrCard =
        document.createElement("div");

      qrCard.className =
        "customer-item";

      qrCard.innerHTML = `
  <strong>QR Code</strong>
  <span>Format: ${qrCode.qr_format}</span>
  <span>Status: ${qrCode.status}</span>
  <span>File URL: ${qrCode.file_url || "Not generated yet"}</span>

  <button
    type="button"
    class="button"
    id="generate-qr-${qrCode.id}"
  >
    Generate QR
  </button>
`;
const generateQrButton =
  qrCard.querySelector(
    "#generate-qr-" + qrCode.id
  );

if (generateQrButton) {

  generateQrButton.addEventListener(
    "click",
    async function() {

      generateQrButton.disabled = true;

      generateQrButton.textContent =
        "Generating...";

      await generateAndUploadQrCode(
        qrCode.id,
        qrCode.destination_id
      );

      generateQrButton.disabled = false;

      generateQrButton.textContent =
        "Generate QR";

    }
  );

    }
      qrCodeList.appendChild(
        qrCard
      );

    }
  );

}


/* SHOW QR CODE FORM */

if (
  qrCodeDestination &&
  qrCodeFormContainer
) {

  qrCodeDestination.addEventListener(
    "change",
    function() {

      if (qrCodeDestination.value) {

        qrCodeFormContainer.hidden =
          false;

        loadQrCodes();

      } else {

        qrCodeFormContainer.hidden =
          true;

        if (qrCodeList) {

          qrCodeList.innerHTML =
            "<p>Select a QR destination to manage QR codes.</p>";

        }

      }

    }
  );

}


/* SAVE QR CODE */

if (qrCodeForm) {

  qrCodeForm.addEventListener(
    "submit",
    async function(event) {

      event.preventDefault();

      const destinationId =
        qrCodeDestination.value;

      const qrFormat =
        document.getElementById(
          "qr-code-format"
        ).value;

      const status =
        document.getElementById(
          "qr-code-status"
        ).value;


      if (!destinationId) {

        if (qrCodeMessage) {

          qrCodeMessage.textContent =
            "Please select a QR destination.";

        }

        return;

      }


      if (qrCodeMessage) {

        qrCodeMessage.textContent =
          "Saving QR code...";

      }


      const {
        error
      } = await supabase
        .from("qr_codes")
        .insert({

          destination_id:
            destinationId,

          qr_format:
            qrFormat,

          status:
            status

        });


      if (error) {

        console.error(
          "QR code save failed:",
          error
        );

        if (qrCodeMessage) {

          qrCodeMessage.textContent =
            "✗ Unable to save QR code: " +
            error.message;

        }

        return;

      }


      if (qrCodeMessage) {

        qrCodeMessage.textContent =
          "✓ QR code record saved successfully.";

      }


      qrCodeForm.reset();

      document.getElementById(
        "qr-code-format"
      ).value = "png";

      document.getElementById(
        "qr-code-status"
      ).value = "active";


      await loadQrCodes();

    }
  );

}


/* CANCEL QR CODE FORM */

if (
  cancelQrCodeButton &&
  qrCodeFormContainer
) {

  cancelQrCodeButton.addEventListener(
    "click",
    function() {

      qrCodeFormContainer.hidden =
        true;

      if (qrCodeMessage) {

        qrCodeMessage.textContent =
          "";

      }

    }
  );

}


/* LOAD QR CODE DESTINATIONS */

if (qrCodeDestination) {

  await loadQrCodeDestinations();

}

/* LOAD BUSINESS PROFILE LIST */

await loadBusinessProfiles();

await loadCustomers();

}



/*
   =====================
   START APPLICATION
   ========================= */

if (document.readyState === "loading") {

  document.addEventListener(
    "DOMContentLoaded",
    startNemesisQR
  );

} else {

  startNemesisQR();

    }
