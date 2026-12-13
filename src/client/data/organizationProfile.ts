export type CapacitySector = {
  title: string
  category: 'Humanitarian & Resilience' | 'Health & Basic Services' | 'Empowerment & Cohesion'
}

export const organizationalCapacityStatement = {
  heading: 'Organizational Capacity Statement',
  registrationSummary:
    'Care for Pastoralists Organization (CFPO) is a youth-led Ethiopian civil society organization registered and licensed on February 26, 2024, with the Federal Democratic Republic of Ethiopia Authority for Civil Society Organizations under Proclamation No. 1113/2019 (Certificate No. 7238).',
  solutionsSummary:
    'It delivers locally led, community-driven humanitarian and development solutions for pastoralist and agro-pastoralist communities. Established and governed by dedicated professionals, CFPO combines local knowledge, community trust, and technical expertise to address the interconnected challenges of poverty, drought, climate shocks, conflict, gender inequality, and limited access to essential services.',
  comparativeAdvantage:
    "CFPO's comparative advantage lies in its deep-rooted presence within pastoralist communities and its ability to reach vulnerable populations in remote and underserved areas where development and humanitarian needs are greatest. The organization adopts a participatory and rights-based approach that places communities at the center of planning, implementation, monitoring, and decision-making processes, ensuring ownership, sustainability, and long-term impact.",
} as const

export const organizationalObjective = {
  heading: 'Organizational Objective',
  statement:
    'To create resilient, self-reliant, and prosperous pastoralist and agro-pastoralist communities capable of overcoming the impacts of poverty, drought, climate shocks, conflict, vulnerability, gender inequality, and social exclusion while enjoying equitable access to opportunities, services, and sustainable livelihoods.',
} as const

export const technicalProgrammaticCapacity = {
  heading: 'Technical and Programmatic Capacity',
  intro:
    'CFPO possesses the institutional capacity to design, implement, and manage integrated humanitarian, recovery, resilience, and development programs across multiple thematic sectors:',
  // Deduplicated authoritative list of 12 thematic sectors
  sectors: [
    { title: 'Food Security and Climate-Smart Agriculture', category: 'Humanitarian & Resilience' },
    { title: 'Livelihoods and Economic Recovery', category: 'Humanitarian & Resilience' },
    { title: 'Humanitarian Response', category: 'Humanitarian & Resilience' },
    { title: 'Environmental Protection and Climate Resilience', category: 'Humanitarian & Resilience' },
    { title: 'Health', category: 'Health & Basic Services' },
    { title: 'Community Health Promotion', category: 'Health & Basic Services' },
    { title: 'Water, Sanitation, and Hygiene (WASH)', category: 'Health & Basic Services' },
    { title: 'Education and Child Protection', category: 'Health & Basic Services' },
    { title: "Women's and Girls' Empowerment", category: 'Empowerment & Cohesion' },
    { title: 'Entrepreneurship for Unemployed Youth', category: 'Empowerment & Cohesion' },
    { title: 'Peace Building and Social Cohesion', category: 'Empowerment & Cohesion' },
    { title: 'Civic Engagement and Community Development', category: 'Empowerment & Cohesion' },
  ] satisfies CapacitySector[],
  methodology:
    'The organization applies evidence-based programming, community engagement methodologies, and inclusive approaches that ensure meaningful participation of women, youth, persons with disabilities, internally displaced persons (IDPs), and other marginalized groups.',
} as const

export const institutionalOperationalCapacity = {
  heading: 'Institutional and Operational Capacity',
  intro:
    'CFPO operates under a robust governance framework led by the Board of Directors and Executive Director, supported by independent Auditors, the Program Manager, and dedicated Admin & Finance leadership. The organization maintains systems for financial management, procurement, human resources, project management, monitoring and evaluation, and organizational accountability.',
  strengthsHeading: 'Key Institutional Strengths',
  strengths: [
    'Strong grassroots networks and community acceptance.',
    'Access to local leaders, community volunteers, and government structures.',
    'Capacity to implement projects in hard-to-reach pastoralist settings.',
    'Transparent financial and administrative management practices.',
    'Commitment to safeguarding, protection, and accountability standards.',
    'Effective coordination with government, donors, civil society organizations, and community institutions.',
  ],
} as const

export const mealApproach = {
  heading: 'Monitoring, Evaluation, Accountability and Learning (MEAL)',
  summary:
    'CFPO integrates Monitoring, Evaluation, Accountability, and Learning (MEAL) throughout the project cycle to ensure quality programming, measurable results, and continuous improvement.',
  accountability:
    'The organization promotes accountability to affected populations through community feedback mechanisms, complaint response systems, regular field monitoring, performance tracking, and learning reviews.',
  pillars: [
    'Community feedback mechanisms',
    'Complaint response systems',
    'Regular field monitoring',
    'Performance tracking',
    'Structured learning reviews',
  ],
} as const

export const partnershipSustainability = {
  heading: 'Partnership and Sustainability Approach',
  collaboration:
    'CFPO believes that sustainable development is achieved through strong partnerships and local ownership. The organization collaborates with government institutions, development partners, civil society organizations, research institutions, private-sector actors, and community structures to maximize resources, strengthen resilience, and scale impact.',
  sustainability:
    'By investing in local capacity, promoting community leadership, and leveraging indigenous knowledge and resources, CFPO ensures that interventions remain sustainable beyond project completion.',
  collaborators: [
    'Government institutions',
    'Development partners & donors',
    'Civil society organizations',
    'Research institutions',
    'Private-sector actors',
    'Community structures',
  ],
} as const

export const donorCommitment = {
  heading: 'Commitment to Donors and Partners',
  delivery:
    'CFPO is committed to delivering high-quality, cost-effective, accountable, and results-oriented programs that align with national development priorities and donor requirements.',
  principlesIntro:
    'The organization adheres to the principles of transparency, integrity, inclusiveness, neutrality, and accountability while ensuring that resources entrusted to it generate meaningful and lasting change for vulnerable communities.',
  principles: [
    'Transparency',
    'Integrity',
    'Inclusiveness',
    'Neutrality',
    'Accountability',
  ],
  positioning:
    'As a trusted local actor, CFPO is uniquely positioned to bridge humanitarian assistance, resilience building, and sustainable development, empowering pastoralist communities to thrive in the face of social, economic, and climate-related challenges.',
} as const
