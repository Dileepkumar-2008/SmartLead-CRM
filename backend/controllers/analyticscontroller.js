const Lead = require("../models/lead");
const Customer = require("../models/customer");
const FollowUp = require("../models/followup");

exports.getAnalytics = async (req, res) => {
  try {
    const userId = req.user._id;

    // 1. TOTAL COUNTS
    const [
      totalLeads,
      totalCustomers,
      convertedLeads,
      interestedLeads,
      totalFollowUps,
      completedFollowUps,
      pendingFollowUps,
      overdueFollowUps
    ] = await Promise.all([

      Lead.countDocuments({ userId }),

      Customer.countDocuments({ userId }),

      Lead.countDocuments({
        userId,
        status: "Converted"
      }),

      Lead.countDocuments({
        userId,
        status: "Interested"
      }),

      FollowUp.countDocuments({ userId }),

      FollowUp.countDocuments({
        userId,
        status: "Completed"
      }),

      FollowUp.countDocuments({
        userId,
        status: "Pending"
      }),

      FollowUp.countDocuments({
        userId,
        status: "Pending",
        dueDate: { $lt: new Date() }
      })
    ]);

    // 2. CONVERSION RATE
    const conversionRate = totalLeads
      ? Number(((convertedLeads / totalLeads) * 100).toFixed(2))
      : 0;

    // 3. LEAD STATUS DISTRIBUTION
    const statusResults = await Lead.aggregate([
      { $match: { userId } },
      {
        $group: {
          _id: "$status",
          count: { $sum: 1 }
        }
      }
    ]);

    const statuses = [
      "New",
      "Contacted",
      "Interested",
      "Converted",
      "Lost"
    ];

    const statusDistribution = statuses.map(status => ({
      name: status,
      value:
        statusResults.find(item => item._id === status)?.count || 0
    }));

    // 4. LAST SIX MONTHS LEADS
    const monthlyResults = await Lead.aggregate([
      {
        $match: {
          userId,
          createdAt: {
            $gte: new Date(
              new Date().getFullYear(),
              new Date().getMonth() - 5,
              1
            )
          }
        }
      },
      {
        $group: {
          _id: {
            year: { $year: "$createdAt" },
            month: { $month: "$createdAt" }
          },
          leads: { $sum: 1 }
        }
      },
      { $sort: { "_id.year": 1, "_id.month": 1 } }
    ]);

    const monthlyLeads = [];

    for (let i = 5; i >= 0; i--) {
      const date = new Date();
      date.setDate(1);
      date.setMonth(date.getMonth() - i);

      const year = date.getFullYear();
      const month = date.getMonth() + 1;

      const result = monthlyResults.find(
        item =>
          item._id.year === year &&
          item._id.month === month
      );

      monthlyLeads.push({
        month: date.toLocaleString("en-US", {
          month: "short"
        }),
        leads: result?.leads || 0
      });
    }

    // 5. LEAD SOURCE DISTRIBUTION
    const sourceResults = await Lead.aggregate([
      { $match: { userId } },
      {
        $group: {
          _id: {
            $ifNull: ["$source", "Unknown"]
          },
          count: { $sum: 1 }
        }
      },
      { $sort: { count: -1 } }
    ]);

    const leadSources = sourceResults.map(item => ({
      name: item._id,
      value: item.count
    }));

    // 6. RECENT LEADS
    const recentLeads = await Lead.find({ userId })
      .sort({ createdAt: -1 })
      .limit(5)
      .select("name email company status source createdAt");

    // 7. FOLLOW-UP PERFORMANCE
    const followUpPerformance = [
      {
        name: "Completed",
        value: completedFollowUps
      },
      {
        name: "Pending",
        value: pendingFollowUps
      },
      {
        name: "Overdue",
        value: overdueFollowUps
      }
    ];

    res.status(200).json({
      summary: {
        totalLeads,
        totalCustomers,
        convertedLeads,
        interestedLeads,
        conversionRate,
        totalFollowUps,
        completedFollowUps,
        pendingFollowUps,
        overdueFollowUps
      },

      statusDistribution,
      monthlyLeads,
      leadSources,
      followUpPerformance,
      recentLeads
    });

  } catch (error) {
    console.error("Analytics Error:", error);

    res.status(500).json({
      message: "Unable to load analytics"
    });
  }
};