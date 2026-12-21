package com.swasthya.doctor.entity;

import jakarta.persistence.*;

@Entity
@Table(name = "DOCTOR")
public class Doctor {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private Long userId;
    private String name;
    private String email;
    private String specialty;
    private String degree;
    private String experience;
    private String hospital;
    private String mciNumber;
    private String status; // "PENDING", "VERIFIED", "REJECTED"
    private String rating;
    private String fee;
    @Column(columnDefinition = "TEXT")
    private String image;

    @Column(columnDefinition = "TEXT")
    private String profilePhotoUrl;

    private String licenseDocUrl;
    private String governmentIdUrl;
    private String degreeCertUrl;

    public Doctor() {
        this.status = "VERIFIED";
        this.rating = "4.9";
        this.fee = "₹150";
    }

    public Doctor(Long userId, String name, String email, String specialty, String degree, String experience, String hospital, String mciNumber, String image) {
        this.userId = userId;
        this.name = name;
        this.email = email;
        this.specialty = specialty;
        this.degree = degree;
        this.experience = experience;
        this.hospital = hospital;
        this.mciNumber = mciNumber;
        this.status = "VERIFIED";
        this.rating = "4.9";
        this.fee = "₹150";
        this.image = image;
        this.profilePhotoUrl = image;
    }

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public Long getUserId() { return userId; }
    public void setUserId(Long userId) { this.userId = userId; }

    public String getName() { return name; }
    public void setName(String name) { this.name = name; }

    public String getEmail() { return email; }
    public void setEmail(String email) { this.email = email; }

    public String getSpecialty() { return specialty; }
    public void setSpecialty(String specialty) { this.specialty = specialty; }

    public String getDegree() { return degree; }
    public void setDegree(String degree) { this.degree = degree; }

    public String getExperience() { return experience; }
    public void setExperience(String experience) { this.experience = experience; }

    public String getHospital() { return hospital; }
    public void setHospital(String hospital) { this.hospital = hospital; }

    public String getMciNumber() { return mciNumber; }
    public void setMciNumber(String mciNumber) { this.mciNumber = mciNumber; }

    public String getStatus() { return status; }
    public void setStatus(String status) { this.status = status; }

    public String getRating() { return rating; }
    public void setRating(String rating) { this.rating = rating; }

    public String getFee() { return fee; }
    public void setFee(String fee) { this.fee = fee; }

    public String getImage() { return image; }
    public void setImage(String image) { 
        this.image = image; 
        if (this.profilePhotoUrl == null) this.profilePhotoUrl = image;
    }

    public String getProfilePhotoUrl() { return profilePhotoUrl != null ? profilePhotoUrl : image; }
    public void setProfilePhotoUrl(String profilePhotoUrl) { this.profilePhotoUrl = profilePhotoUrl; }

    public String getLicenseDocUrl() { return licenseDocUrl; }
    public void setLicenseDocUrl(String licenseDocUrl) { this.licenseDocUrl = licenseDocUrl; }

    public String getGovernmentIdUrl() { return governmentIdUrl; }
    public void setGovernmentIdUrl(String governmentIdUrl) { this.governmentIdUrl = governmentIdUrl; }

    public String getDegreeCertUrl() { return degreeCertUrl; }
    public void setDegreeCertUrl(String degreeCertUrl) { this.degreeCertUrl = degreeCertUrl; }
}
