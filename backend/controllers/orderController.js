const Order = require('../model/Order');
const orderController = require('../controllers/orderController');

const sendEmail = require('../utils/sendEmail');

//Create New Order
const createOrder = async (req, res) => {
    try {
        const { items, totalAmount, address, paymentId } = req.body;
        if ( !userId || items.length === 0 || !totalAmount || !address ) {
            return res.status(400).json({ message: 'All fields are required' });
        }
        else {
            const order = new Order({
                user: req.user._id,
                items,
                totalAmount,
                address,
                paymentId
            });
            await order.save();
            const message = `Your order has been created successfully. Order ID: ${order._id}, Total Amount: ${totalAmount}, Shipping Address: ${address}. Thank you for shopping with us!`;
            await sendEmail(req.user.email, 'Order Created', message);
            res.status(201).json({ message: 'Order created successfully', order });
        }
    } catch (error) {
        res.status(500).json({ message: 'Server error', error });
    }
};

//My Orders
const myOrders = async (req, res) => {
    try {
        const orders = await Order.find({ user: req.user._id }).populate('items.productId', 'name price');
        res.json(orders);
    } catch (error) {
        res.status(500).json({ message: 'Error fetching orders', error });
    }
};

// Get Orders
const getOrders = async (req, res) => {
    try {
        const orders = await Order.find({}).populate('userId', 'id name');
        res.json(orders);
    }
    catch(error) {
        res.status(500).json({message: 'Error fetching orders', error});
    }
};

// Update Status
const updateOrderStatus = async (req, res) => {
    try {
        const { status } = req.body;
        const order = await Order.findById(req.params.id);
        if (order) {
            order.status = status;
            await order.save();
            res.json({message: 'Order status updated', order});
        }
        else {
            res.status(404).json({message: 'Order not found'});
        }
    } catch (error) {
        res.status(500).json({message: 'Error updating order status', error});
    }
};

module.exports = {
    createOrder,
    myOrders,
    getOrders,
    updateOrderStatus,
};