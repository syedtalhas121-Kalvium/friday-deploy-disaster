const express = require('express');
const router = express.Router();
const { PrismaClient } = require('@prisma/client');
const AppError = require('./utils/AppError');

const prisma = new PrismaClient();

function parseUserId(rawId) {
  const id = Number(rawId);
  if (!Number.isInteger(id) || id <= 0) {
    throw new AppError('User ID must be a positive integer', 400);
  }
  return id;
}

// POST /users
async function createUser(req, res, next) {
  const { name, email } = req.body || {};

  if (
    typeof name !== 'string' ||
    !name.trim() ||
    typeof email !== 'string' ||
    !email.trim()
  ) {
    return next(new AppError('Name and email are required', 400));
  }

  try {
    const user = await prisma.user.create({
      data: {
        name: name.trim(),
        email: email.trim(),
      },
    });
    res.status(201).json(user);
  } catch (error) {
    next(error);
  }
}

// GET /users/:id
async function getUser(req, res, next) {
  try {
    const id = parseUserId(req.params.id);
    const user = await prisma.user.findUnique({ where: { id } });

    if (!user) {
      return next(new AppError('User not found', 404));
    }

    res.json({ id: user.id, name: user.name, email: user.email });
  } catch (err) {
    next(err);
  }
}

// DELETE /users/:id
async function deleteUser(req, res, next) {
  try {
    const id = parseUserId(req.params.id);
    await prisma.user.delete({ where: { id } });
    res.status(204).send();
  } catch (err) {
    next(err);
  }
}

router.post('/', createUser);
router.get('/:id', getUser);
router.delete('/:id', deleteUser);

module.exports = router;
