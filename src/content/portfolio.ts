// Checked against the local robotics résumé; GPA, phone and public PDF are omitted.
export const about = [
  'I’m Coleman, a computer science student building at the intersection of software and the physical world.',
  'My work spans robotic motion, sensing, autonomous behavior, desktop software, and data automation. I also serve as a Resident Advisor at The University of Alabama.',
]
export const education = {
  institution: 'The University of Alabama', degree: 'B.S. Computer Science',
  minors: 'Robotics and Electrical Engineering', expected: 'May 2029', location: 'Tuscaloosa, Alabama',
}
export const experience = [
  { dates: '2026 — present', role: 'Resident Advisor', organization: 'The University of Alabama', summary: 'Mentoring residents, resolving concerns, and connecting people with campus resources.' },
  { dates: 'Summers 2025 — 2026', role: 'Information Technology Intern', organization: 'G&J Pepsi-Cola Bottlers', summary: 'Fabric and PySpark pipelines, operational dashboards, and Power Apps automation.' },
]
export const projects = [
  { id: 'argus', title: 'ARGUS', tag: 'Robotics · Arduino', description: 'A 3-DOF robotic creature with servo-driven motion, ultrasonic sensing, and expressive responses.', detail: 'An Arduino-based robotic platform combining PWM servo control, proximity sensing, and LED expressions. Its control software coordinates sensor-triggered behavior through a finite-state machine.', tools: 'Arduino · PWM · FSM · Sensors' },
  { id: 'astrolocator', title: 'AstroLocator', tag: 'Autonomy · Raspberry Pi', description: 'A two-axis celestial pointing system that turns astronomical coordinates into physical motion.', detail: 'Python astronomical calculations convert celestial coordinates to altitude and azimuth. Raspberry Pi GPIO drives PWM servos, with cardinal alignment calibration and servo travel limits.', tools: 'Python · Raspberry Pi · GPIO · Astronomy', url: 'https://github.com/Cole789/AstroLocator' },
  { id: 'colibri', title: 'Colibri', tag: 'Software · Rust / TypeScript', description: 'A desktop space for modeling interconnected ideas through cards and relationships.', detail: 'A closed-alpha Tauri desktop application with a custom interactive canvas, semantic card roles, relationship modeling, and Rust-backed persistence over an extensible graph data model.', tools: 'Rust · TypeScript · Tauri · Graphs' },
  { id: 'vex', title: 'VEX Robotics', tag: 'Controls · C++', description: 'Feedback control, odometry, and sensor-based autonomous robot navigation.', detail: 'As software lead and team president, I programmed C++ control systems using PID feedback, odometry, and autonomous routines, while contributing to team operations, fundraising, and sponsorship.', tools: 'C++ · PID · Odometry · Navigation' },
]
export type Project = typeof projects[number]

export const skillGroups = [
  { title: 'Code', skills: ['C++', 'Python', 'C', 'Rust', 'TypeScript', 'SQL', 'MATLAB'] },
  { title: 'Robotics', skills: ['PID control', 'Finite-state machines', 'PWM', 'Odometry', 'Navigation', 'Computer vision'] },
  { title: 'Build', skills: ['Arduino', 'Raspberry Pi', 'Linux', 'OpenCV', 'Webots', 'Tauri', 'Fusion 360', 'Git'] },
  { title: 'Data', skills: ['PySpark', 'Microsoft Fabric', 'ETL / ELT', 'Delta Lake', 'Power Apps', 'Power Automate'] },
]
