package com.account.accountmanagement.service;

import com.account.accountmanagement.dto.request.TransactionRequest;
import com.account.accountmanagement.dto.response.TransactionResponse;
import com.account.accountmanagement.entity.Account;
import com.account.accountmanagement.entity.Transaction;
import com.account.accountmanagement.entity.Transaction.TransactionStatus;
import com.account.accountmanagement.entity.Transaction.TransactionType;
import com.account.accountmanagement.exception.BadRequestException;
import com.account.accountmanagement.exception.ResourceNotFoundException;
import com.account.accountmanagement.repository.AccountRepository;
import com.account.accountmanagement.repository.TransactionRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import java.util.List;
import java.util.stream.Collectors;

@Service
public class TransactionService {

    @Autowired
    private TransactionRepository transactionRepository;

    @Autowired
    private AccountRepository accountRepository;

    @Transactional
    public TransactionResponse deposit(TransactionRequest request) {
        Account account = accountRepository.findByAccountNumber(request.getAccountNumber())
                .orElseThrow(() -> new ResourceNotFoundException("Account not found"));

        account.setBalance(account.getBalance().add(request.getAmount()));
        accountRepository.save(account);

        Transaction transaction = createTransaction(
                account, request.getAmount(),
                TransactionType.DEPOSIT,
                TransactionStatus.SUCCESS,
                request.getDescription());

        return mapToResponse(transactionRepository.save(transaction));
    }

    @Transactional
    public TransactionResponse withdraw(TransactionRequest request) {
        Account account = accountRepository.findByAccountNumber(request.getAccountNumber())
                .orElseThrow(() -> new ResourceNotFoundException("Account not found"));

        if (account.getBalance().compareTo(request.getAmount()) < 0) {
            throw new BadRequestException("Insufficient balance");
        }

        account.setBalance(account.getBalance().subtract(request.getAmount()));
        accountRepository.save(account);

        Transaction transaction = createTransaction(
                account, request.getAmount(),
                TransactionType.WITHDRAWAL,
                TransactionStatus.SUCCESS,
                request.getDescription());

        return mapToResponse(transactionRepository.save(transaction));
    }

    @Transactional
    public TransactionResponse transfer(String fromAccountNumber,
                                        TransactionRequest request) {
        Account fromAccount = accountRepository.findByAccountNumber(fromAccountNumber)
                .orElseThrow(() -> new ResourceNotFoundException("Source account not found"));

        Account toAccount = accountRepository.findByAccountNumber(request.getAccountNumber())
                .orElseThrow(() -> new ResourceNotFoundException("Destination account not found"));

        if (fromAccount.getBalance().compareTo(request.getAmount()) < 0) {
            throw new BadRequestException("Insufficient balance");
        }

        fromAccount.setBalance(fromAccount.getBalance().subtract(request.getAmount()));
        toAccount.setBalance(toAccount.getBalance().add(request.getAmount()));
        accountRepository.save(fromAccount);
        accountRepository.save(toAccount);

        Transaction transaction = createTransaction(
                fromAccount, request.getAmount(),
                TransactionType.TRANSFER,
                TransactionStatus.SUCCESS,
                "Transfer to " + request.getAccountNumber());

        return mapToResponse(transactionRepository.save(transaction));
    }

    public List<TransactionResponse> getTransactionHistory(String accountNumber) {
        Account account = accountRepository.findByAccountNumber(accountNumber)
                .orElseThrow(() -> new ResourceNotFoundException("Account not found"));

        return transactionRepository
                .findByAccountIdOrderByTransactionDateDesc(account.getId())
                .stream()
                .map(this::mapToResponse)
                .collect(Collectors.toList());
    }

    private Transaction createTransaction(Account account,
                                          java.math.BigDecimal amount,
                                          TransactionType type,
                                          TransactionStatus status,
                                          String description) {
        Transaction transaction = new Transaction();
        transaction.setAccount(account);
        transaction.setAmount(amount);
        transaction.setTransactionType(type);
        transaction.setStatus(status);
        transaction.setDescription(description);
        return transaction;
    }

    private TransactionResponse mapToResponse(Transaction transaction) {
        TransactionResponse response = new TransactionResponse();
        response.setId(transaction.getId());
        response.setTransactionType(transaction.getTransactionType());
        response.setAmount(transaction.getAmount());
        response.setTransactionDate(transaction.getTransactionDate());
        response.setDescription(transaction.getDescription());
        response.setStatus(transaction.getStatus());
        response.setAccountNumber(transaction.getAccount().getAccountNumber());
        return response;
    }
}