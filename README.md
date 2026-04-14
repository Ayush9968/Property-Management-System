Property Management System: A Comprehensive Administrative Solution

This application is a full-stack software solution designed to streamline the administration of residential properties. Developed using the Node.js runtime environment, the MySQL relational database, and the Tailwind CSS framework, the system provides a centralized platform for property owners and occupants to manage their respective obligations with enhanced efficiency and transparency.

🚀 Functional Overview

  Administrative Interface (Landlord)
  
  Dashboard Analytics: Provides real-time visualization of key performance indicators, including total property inventory, active tenancy counts, and outstanding maintenance requirements.
  
  Asset Management: Enables the registration of new residential units, which automatically generates unique alphanumeric invitation codes to facilitate secure tenant synchronization.
  
  Occupancy Oversight: Permits the systematic monitoring of tenant assignments across the managed property portfolio.
  
  Maintenance Resolution Workflow: Offers a structured environment for reviewing, tracking, and finalizing facility service requests initiated by residents.

Resident Interface (Tenant)
  
  Account Provisioning: A secure registration process that utilizes administrator-provided synchronization codes to ensure accurate unit assignment.
  
  Unit Specifications: Provides residents with immediate access to individualized lease details and financial obligations.
  
  Service Procurement: A formalized mechanism for reporting facility defects or maintenance requirements directly to property management.
  
  Financial Records: Maintains a comprehensive and transparent history of all historical rental disbursements.
  .

🛠️ Technical Specifications

  Frontend Architecture: Developed using HTML5, ECMAScript 6+, and the Tailwind CSS utility-first framework for responsive design.
  
  Backend Infrastructure: Built upon the Node.js runtime environment utilizing the Express.js web application framework.
  
  Database Management: Powered by a MySQL Relational Database Management System (RDBMS).
  
  Security Protocols: Implements the bcrypt library to ensure robust cryptographic hashing and secure storage of user credentials.

📋 Deployment and Installation Procedures

  Database Initialization: Execute the provided setup.sql script within a MySQL environment to establish the necessary relational schema and tables.
  
  Dependency Management: Within the project's root directory, utilize the Node Package Manager (npm) to install required libraries: express, mysql2, cors, and bcrypt.
  
  Authentication Configuration: Modify the database connection parameters within server.js to reflect the local environment's administrative credentials.
  
  Application Execution: Initiate the backend service via the command-line interface using node server.js and access the primary interface through login.html.
  
  Institutional Context: Database Management Systems Course Requirement
  Developer: Ayush
