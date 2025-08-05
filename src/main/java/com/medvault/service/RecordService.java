package com.medvault.service;

import com.medvault.model.MedicalRecord;
import com.medvault.model.User;
import com.medvault.repository.MedicalRecordRepository;
import com.medvault.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class RecordService {

    @Autowired
    private MedicalRecordRepository medicalRecordRepository;

    @Autowired
    private UserRepository userRepository;

    public List<MedicalRecord> getRecordsByUserId(Long userId) {
        return medicalRecordRepository.findByUserId(userId);
    }

    public MedicalRecord saveRecord(MedicalRecord record, Long userId) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new RuntimeException("User not found"));
        record.setUser(user);
        return medicalRecordRepository.save(record);
    }
}
