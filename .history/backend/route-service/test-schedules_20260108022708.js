const pool = require('./config/database');

async function testSchedules() {
  try {
    console.log('Testing schedules query...');
    const query = `
      SELECT s.*, r.origin, r.destination
      FROM schedules s
      JOIN routes r ON s.route_id = r.id
      ORDER BY s.departure_time ASC
      LIMIT 3
    `;
    
    const [schedules] = await pool.query(query);
    console.log('Success! Found', schedules.length, 'schedules');
    console.log(JSON.stringify(schedules, null, 2));
    process.exit(0);
  } catch (error) {
    console.error('Error:', error.message);
    console.error('Stack:', error.stack);
    process.exit(1);
  }
}

testSchedules();
