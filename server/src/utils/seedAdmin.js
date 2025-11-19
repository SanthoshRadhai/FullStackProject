const Admin = require('../models/Admin');

const seedDefaultAdmin = async () => {
  const { ADMIN_EMAIL, ADMIN_PASSWORD } = process.env;

  if (!ADMIN_EMAIL || !ADMIN_PASSWORD) {
    console.warn('[Admin] ADMIN_EMAIL or ADMIN_PASSWORD not set; default admin will not be created.');
    return;
  }

  const existing = await Admin.findOne({ email: ADMIN_EMAIL });
  if (existing) {
    console.log('[Admin] Default admin already present');
    return;
  }

  await Admin.create({
    email: ADMIN_EMAIL,
    password: ADMIN_PASSWORD,
  });

  console.log('[Admin] Default admin account provisioned');
};

module.exports = seedDefaultAdmin;



