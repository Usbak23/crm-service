const industries = [
  { _id: '60581da075a0027dc718f603', name: 'Agriculture' },
  { _id: '60581da075a0027dc718f604', name: 'Biotechnology' },
  { _id: '60581da075a0027dc718f605', name: 'Chemical' },
  { _id: '60581da075a0027dc718f606', name: 'Construction' },
  { _id: '60581da075a0027dc718f607', name: 'Consulting' },
  { _id: '60581da075a0027dc718f608', name: 'Energy' },
  { _id: '60581da075a0027dc718f609', name: 'Engineering' },
  { _id: '60581da075a0027dc718f60a', name: 'Government' },
  { _id: '60581da075a0027dc718f60b', name: 'Manufacturing' },
  { _id: '60581da075a0027dc718f60c', name: 'Other' }
]

module.exports = [
  {
    model: "Industry",
    documents: industries
  }
]