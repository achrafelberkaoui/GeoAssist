const mongoose = require("mongoose");
const bcrypt = require("bcrypt");
const geoPointSchema = require("./GeoPoint");

const userSchema = new mongoose.Schema(
  {
    nom: {
      type: String,
      required: true,
      trim: true,
    },

    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },

    password: {
      type: String,
      required: true,
      minlength: 6,
      select: false,
    },

    role: {
      type: String,
      enum: ["client", "technicien"],
      required: true,
    },

    disponibilite: {
      type: Boolean,
      default: false,
    },
    
    missionActive: {
      type: Boolean,
      default: false,
    },

    position: {
      type: geoPointSchema,
      default: undefined,
    },

    positionUpdatedAt: {
      type: Date,
      default: null,
    },
  },
  {
    timestamps: true,
  },
);

userSchema.pre("save", async function () {
  if (!this.isModified("password")) return;

  this.password = await bcrypt.hash(this.password, 10);
});

userSchema.methods.comparerPassword = async function (passwordSaisi) {
  return bcrypt.compare(passwordSaisi, this.password);
};

module.exports = mongoose.model("User", userSchema);
