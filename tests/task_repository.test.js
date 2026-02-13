const TaskRepository = require("../models/task");
jest.setTimeout(30000);

test('should return my task', async () => {
  await require('../db')
  const task = await TaskRepository.findAllWithRelation({
    filter: 'myTask',
    ownData: '61a088918b370d2d44932cf1',
  });

  expect(task.length).toEqual(7);
});

test('should return today task', async () => {
  await require('../db')
  const task = await TaskRepository.findAllWithRelation({
    filter: 'today',
    ownData: '61a088918b370d2d44932cf1',
  });

  expect(task.length).toEqual(1);
});

test('should return all task', async () => {
  await require('../db')
  const task = await TaskRepository.findAllWithRelation({
    ownData: '61a088918b370d2d44932cf1',
  });

  expect(task.length).toEqual(13);
});

test('should return all task with search', async () => {
  await require('../db')
  const task = await TaskRepository.findAllWithRelation({
    search: 'Test Local',
    ownData: '61a088918b370d2d44932cf1',
  });

  expect(task.length).toEqual(2);
});

test('should return all task with due date', async () => {
  await require('../db')
  const task = await TaskRepository.findAllWithRelation({
    dueDate: '2021-10-21',
    ownData: '61a088918b370d2d44932cf1',
  });

  expect(task.length).toEqual(1);
});