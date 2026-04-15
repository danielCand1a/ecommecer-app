const catchError = require('../utils/catchError');
const Product = require('../models/Product');
const Category = require('../models/Category');
const Image = require('../models/Image')
const {Op} = require('sequelize');

const getAll = catchError(async(req, res) => {
    const {categoryId, title } = req.query
    const where = {}
    if(title) where.title = {[Op.iLike]: `%${title}%`}
    if(categoryId) {
        if(isNaN(categoryId) || !Number.isInteger(Number(categoryId)) || Number(categoryId) < 1) {
            return res.status(400).json({ message: "categoryId must be a positive integer" });
        }
        where.categoryId = categoryId
    }
    const results = await Product.findAll({
        include: [Category, Image],
        where: where
    });
    return res.json(results);
});

const create = catchError(async(req, res) => {
    const { title, description, brand, price, categoryId } = req.body;

    if(!title || !description || !brand || price == null) {
        return res.status(400).json({ message: "title, description, brand, and price are required" });
    }

    if(typeof title !== 'string' || title.trim() === '') {
        return res.status(400).json({ message: "title must be a non-empty string" });
    }

    if(typeof description !== 'string' || description.trim() === '') {
        return res.status(400).json({ message: "description must be a non-empty string" });
    }

    if(typeof brand !== 'string' || brand.trim() === '') {
        return res.status(400).json({ message: "brand must be a non-empty string" });
    }

    if(isNaN(price) || Number(price) < 0) {
        return res.status(400).json({ message: "price must be a non-negative number" });
    }

    if(categoryId != null && (isNaN(categoryId) || !Number.isInteger(Number(categoryId)) || Number(categoryId) < 1)) {
        return res.status(400).json({ message: "categoryId must be a positive integer" });
    }

    const result = await Product.create(req.body);
    return res.status(201).json(result);
});

const getOne = catchError(async(req, res) => {
    const { id } = req.params;
    if(isNaN(id) || !Number.isInteger(Number(id)) || Number(id) < 1) {
        return res.status(400).json({ message: "id must be a positive integer" });
    }
    const result = await Product.findByPk(id,{include: [Category, Image]});
    if(!result) return res.status(404).json({ message: "Product not found" });
    return res.json(result);
});

const remove = catchError(async(req, res) => {
    const { id } = req.params;
    if(isNaN(id) || !Number.isInteger(Number(id)) || Number(id) < 1) {
        return res.status(400).json({ message: "id must be a positive integer" });
    }
    const deleted = await Product.destroy({ where: {id} });
    if(deleted === 0) return res.status(404).json({ message: "Product not found" });
    return res.sendStatus(204);
});

const update = catchError(async(req, res) => {
    const { id } = req.params;
    if(isNaN(id) || !Number.isInteger(Number(id)) || Number(id) < 1) {
        return res.status(400).json({ message: "id must be a positive integer" });
    }

    const { title, description, brand, price, categoryId } = req.body;

    if(!title && !description && !brand && price == null && categoryId == null) {
        return res.status(400).json({ message: "At least one field must be provided to update" });
    }

    if(title != null && (typeof title !== 'string' || title.trim() === '')) {
        return res.status(400).json({ message: "title must be a non-empty string" });
    }

    if(description != null && (typeof description !== 'string' || description.trim() === '')) {
        return res.status(400).json({ message: "description must be a non-empty string" });
    }

    if(brand != null && (typeof brand !== 'string' || brand.trim() === '')) {
        return res.status(400).json({ message: "brand must be a non-empty string" });
    }

    if(price != null && (isNaN(price) || Number(price) < 0)) {
        return res.status(400).json({ message: "price must be a non-negative number" });
    }

    if(categoryId != null && (isNaN(categoryId) || !Number.isInteger(Number(categoryId)) || Number(categoryId) < 1)) {
        return res.status(400).json({ message: "categoryId must be a positive integer" });
    }

    const result = await Product.update(
        req.body,
        { where: {id}, returning: true }
    );
    if(result[0] === 0) return res.status(404).json({ message: "Product not found" });
    return res.json(result[1][0]);
});

module.exports = {
    getAll,
    create,
    getOne,
    remove,
    update,
}
